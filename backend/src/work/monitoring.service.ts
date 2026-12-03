import {Injectable,OnModuleDestroy,OnModuleInit} from '@nestjs/common';
import {PrismaService} from '../prisma.service';
import {Prisma} from '../generated/prisma/client';
import {lockExplorer} from '../field/scope.service';

const MISSING_AFTER=2*3600000;
const ESCALATE_AFTER=3600000;
export function missingReport(now:Date,baseline:Date){return now.getTime()-baseline.getTime()>=MISSING_AFTER;}

@Injectable()
export class MonitoringService implements OnModuleInit,OnModuleDestroy {
 private timer?:ReturnType<typeof setInterval>;
 private running=false;
 constructor(private db:PrismaService){}
 onModuleInit(){this.timer=setInterval(()=>void this.tick().catch(()=>console.warn('Activity monitoring pass unavailable')),60000);}
 onModuleDestroy(){clearInterval(this.timer);}
 private async notify(tx:Prisma.TransactionClient,explorerId:string,ownerId:string,escalated:boolean){
  const staff=await tx.user.findMany({where:{isActive:true,OR:[
   {role:'COMMAND_CENTER',assignments:{some:{explorerId,revokedAt:null}}},
   ...(escalated?[{role:'ADMIN' as const}]:[])
  ]},select:{id:true}});
  for(const userId of new Set([ownerId,...staff.map(u=>u.id)])){
   await tx.notification.create({data:{userId,type:escalated?'activity.escalated':'activity.missing',entityId:explorerId,severity:escalated?'DANGER':'WARNING',
    title:escalated?'Activity report still missing':'Activity report missing',message:'An expected activity report is missing. Review the explorer record.',deliveries:{create:{}}}});
  }
 }
 async tick(now=new Date()){
  if(this.running)return;
  this.running=true;
  try{
   let cursor:string|undefined;
   for(;;){
    const profiles=await this.db.explorerProfile.findMany({where:{user:{isActive:true,role:'EXPLORER'}},take:50,orderBy:{id:'asc'},select:{id:true},...(cursor?{cursor:{id:cursor},skip:1}:{})});
    for(const {id} of profiles)await this.db.$transaction(async tx=>{
     await lockExplorer(tx,id);
     const explorer=await tx.explorerProfile.findFirst({where:{id,user:{isActive:true,role:'EXPLORER'}},include:{activities:{where:{source:'MANUAL',recordedAt:{lte:now}},orderBy:{recordedAt:'desc'},take:1}}});
     if(!explorer)return;
     const baseline=explorer.activities[0]?.recordedAt??explorer.createdAt;
     const state=await tx.inactivityEpisode.findUnique({where:{explorerId:id}});
     if(!missingReport(now,baseline)){
      if(state&&!state.recoveredAt)await tx.inactivityEpisode.update({where:{explorerId:id},data:{recoveredAt:now}});
      return;
     }
     if(!state||state.recoveredAt||state.baselineAt.getTime()!==baseline.getTime()){
      const data={baselineAt:baseline,openedAt:now,escalatedAt:null,recoveredAt:null};
      await tx.inactivityEpisode.upsert({where:{explorerId:id},create:{explorerId:id,...data},update:data});
      await this.notify(tx,id,explorer.userId,false);
     }else if(!state.escalatedAt&&now.getTime()-state.openedAt.getTime()>=ESCALATE_AFTER){
      await tx.inactivityEpisode.update({where:{explorerId:id},data:{escalatedAt:now}});
      await this.notify(tx,id,explorer.userId,true);
     }
    });
    if(profiles.length<50)break;
    cursor=profiles.at(-1)!.id;
   }
  }finally{this.running=false;}
 }
}
