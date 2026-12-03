import { ConflictException, ForbiddenException, Injectable, NotFoundException, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Prisma } from '../generated/prisma/client';
import { Principal } from '../common/http';
import { digest } from '../auth.service';
import { NotificationsGateway } from '../notifications.gateway';
import { freshness, lockExplorer } from '../field/scope.service';
import { SosDto } from './emergency.dto';

const include = { transitions: { orderBy: [{createdAt:'asc'}, {id:'asc'}] } } satisfies Prisma.EmergencyInclude;
type Incident = Prisma.EmergencyGetPayload<{include:typeof include}>;
type Target = 'ACKNOWLEDGED'|'RESOLVED'|'CANCELLED';
const view = ({id, explorerId, status, message, context, triggeredAt, transitions}: Incident) => ({
  id, explorerId, status, message, context, triggeredAt,
  transitions: transitions.map(({fromStatus,toStatus,createdAt,reason})=>({fromStatus,toStatus,createdAt,reason}))
});
const intervals = [2,5,10] as const;
@Injectable()
export class EmergencyService implements OnModuleInit, OnModuleDestroy {
  private timer?: ReturnType<typeof setInterval>;
  private ticking = false;
  constructor(private db: PrismaService, private gateway: NotificationsGateway) {}
  onModuleInit() {
    this.timer = setInterval(() => { void this.escalate().catch(() => console.warn('Emergency escalation pass unavailable')); }, 5000);
  }
  onModuleDestroy() { clearInterval(this.timer); }
  private owner(p: Principal) {
    if(p.role!=='EXPLORER'||!p.explorerId) throw new ForbiddenException('An explorer account is required.');
    return p.explorerId;
  }
  private scope(p: Principal): Prisma.EmergencyWhereInput {
    if(p.role==='ADMIN') return {};
    if(p.role==='COMMAND_CENTER') return {explorer:{assignments:{some:{operatorId:p.userId,revokedAt:null}}}};
    return {explorer:{userId:p.userId}};
  }
  private async notify(tx: Prisma.TransactionClient, incident: {id:string;explorerId:string}, type:string, includeOwner=false) {
    const users = await tx.user.findMany({where:{isActive:true,OR:[
      {role:'ADMIN'},
      {role:'COMMAND_CENTER',assignments:{some:{explorerId:incident.explorerId,revokedAt:null}}},
      ...(includeOwner?[{profile:{id:incident.explorerId}}]:[])
    ]},select:{id:true}});
    for(const {id:userId} of users) await tx.notification.create({data:{
      userId, type, entityId:incident.id, title:type==='emergency.created'?'SOS submitted':type==='emergency.escalated'?'SOS awaiting acknowledgment':'SOS status updated',
      message:'Open Emergencies to review the current status.',severity:'CRITICAL',deliveries:{create:{}}
    }});
  }
  async submit(p:Principal, dto:SosDto) {
    const explorerId=this.owner(p), message=dto.message?.trim()||null, payloadHash=digest(JSON.stringify(message));
    const idempotencyKey=dto.key.toLowerCase();
    const item=await this.db.$transaction(async tx=>{
      await lockExplorer(tx,explorerId);
      const old=await tx.emergency.findUnique({where:{explorerId_idempotencyKey:{explorerId,idempotencyKey}},include});
      if(old){
        if(old.payloadHash!==payloadHash) throw new ConflictException('This SOS reference already belongs to a different message.');
        return old;
      }
      const at=new Date();
      const [position,weather,risk]=await Promise.all([
        tx.location.findFirst({where:{explorerId},orderBy:[{recordedAt:'desc'},{id:'desc'}]}),
        tx.weatherObservation.findFirst({where:{explorerId},orderBy:[{receivedAt:'desc'},{id:'desc'}]}),
        tx.riskAssessment.findFirst({where:{explorerId},orderBy:[{calculatedAt:'desc'},{id:'desc'}]})
      ]);
      const context={
        position:position?{latitude:position.latitude,longitude:position.longitude,accuracy:position.accuracy,source:position.source,recordedAt:position.recordedAt.toISOString(),freshness:freshness(position.recordedAt,900000,at)}:null,
        weather:weather?{id:weather.id,source:weather.source,observedAt:weather.observedAt.toISOString(),freshness:freshness(weather.observedAt,3600000,at)}:null,
        risk:risk?{id:risk.id,score:risk.overallScore,level:risk.riskLevel,version:risk.configVersion,calculatedAt:risk.calculatedAt.toISOString(),freshness:freshness(risk.calculatedAt,60000,at)}:null
      };
      const created=await tx.emergency.create({data:{explorerId,type:'SOS',severity:'CRITICAL',message,context,idempotencyKey,payloadHash,triggeredAt:at,
        nextEscalationAt:new Date(at.getTime()+intervals[0]*60000),
        transitions:{create:{actorId:p.userId,toStatus:'ACTIVE'}}
      },include});
      await tx.auditLog.create({data:{userId:p.userId,action:'emergency.created',entityType:'Emergency',entityId:created.id}});
      await this.notify(tx,created,'emergency.created');
      return created;
    });
    return view(item);
  }
  async byKey(p:Principal,key:string) {
    const explorerId=this.owner(p);
    const item=await this.db.emergency.findUnique({where:{explorerId_idempotencyKey:{explorerId,idempotencyKey:key.toLowerCase()}},include});
    if(!item) throw new NotFoundException('SOS reference not found.');
    return this.get(p,item.id);
  }
  async get(p:Principal,id:string) {
    const item=await this.db.emergency.findFirst({where:{id,...this.scope(p)},include});
    if(!item) throw new NotFoundException('Incident not found.');
    await this.db.auditLog.create({data:{userId:p.userId,action:'emergency.read',entityType:'Emergency',entityId:id}});
    return view(item);
  }
  async list(p:Principal,limit:number,cursor?:string) {
    const items=await this.db.emergency.findMany({where:this.scope(p),orderBy:[{triggeredAt:'desc'},{id:'desc'}],take:limit+1,...(cursor?{cursor:{id:cursor},skip:1}:{})});
    await this.db.auditLog.create({data:{userId:p.userId,action:'emergency.list',entityType:'Emergency'}});
    return {items:items.slice(0,limit).map(item=>view({...item,transitions:[],context:{}})),nextCursor:items.length>limit?items[limit-1]!.id:null};
  }
  async transition(p:Principal,id:string,target:Target,reason?:string) {
    if(target==='CANCELLED'?p.role==='COMMAND_CENTER':p.role==='EXPLORER') throw new ForbiddenException('This role cannot perform that action.');
    const result=await this.db.$transaction(async tx=>{
      const scoped=await tx.emergency.findFirst({where:{id,...this.scope(p)},select:{explorerId:true}});
      if(!scoped) throw new NotFoundException('Incident not found.');
      await lockExplorer(tx,scoped.explorerId);
      const item=await tx.emergency.findFirst({where:{id,...this.scope(p)},include});
      if(!item) throw new NotFoundException('Incident not found.');
      if(item.status===target) return item;
      const expected=target==='RESOLVED'?'ACKNOWLEDGED':'ACTIVE';
      if(item.status!==expected) throw new ConflictException('This incident can no longer make that transition.');
      const now=new Date();
      const updated=await tx.emergency.update({where:{id},data:{
        status:target,nextEscalationAt:null,
        ...(target==='ACKNOWLEDGED'?{acknowledgedAt:now}:target==='RESOLVED'?{resolvedAt:now}:{cancelledAt:now}),
        transitions:{create:{actorId:p.userId,fromStatus:item.status,toStatus:target,reason:reason?.trim()}}
      },include});
      const action='emergency.'+target.toLowerCase();
      await tx.auditLog.create({data:{userId:p.userId,action,entityType:'Emergency',entityId:id}});
      await this.notify(tx,updated,action,true);
      return updated;
    });
    await this.gateway.publish(result.explorerId,'emergency.updated').catch(()=>undefined);
    return view(result);
  }
  async escalate(now=new Date()) {
    if(this.ticking) return;
    this.ticking=true;
    try{
      const due=await this.db.emergency.findMany({where:{status:'ACTIVE',nextEscalationAt:{lte:now}},orderBy:{nextEscalationAt:'asc'},take:25});
      for(const row of due) await this.db.$transaction(async tx=>{
        await lockExplorer(tx,row.explorerId);
        const item=await tx.emergency.findUniqueOrThrow({where:{id:row.id}});
        if(item.status!=='ACTIVE'||!item.nextEscalationAt||item.nextEscalationAt>now) return;
        const attempt=item.escalationAttempts+1;
        const next=intervals[attempt];
        await this.notify(tx,item,'emergency.escalated');
        await tx.emergency.update({where:{id:item.id},data:{escalationAttempts:attempt,nextEscalationAt:next===undefined?null:new Date(item.triggeredAt.getTime()+next*60000)}});
        await tx.auditLog.create({data:{action:'emergency.escalated',entityType:'Emergency',entityId:item.id,metadata:{attempt,policy:'internal-v1'}}});
      });
    }finally{this.ticking=false;}
  }
}

