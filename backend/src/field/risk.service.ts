import {Injectable,OnModuleInit,OnModuleDestroy} from '@nestjs/common';
import {PrismaService} from '../prisma.service';
import {Prisma} from '../generated/prisma/client';
import {lockExplorer} from './scope.service';
import {evaluateRisk,RISK_CONFIG} from './risk-engine';
import {NotificationsGateway} from '../notifications.gateway';
@Injectable()
export class RiskService implements OnModuleInit,OnModuleDestroy {
 private timer?:ReturnType<typeof setInterval>;private running=false;
 constructor(private db:PrismaService,private gateway:NotificationsGateway){}
 onModuleInit(){this.timer=setInterval(()=>{void this.age().catch(()=>console.warn('Risk ageing pass unavailable'));},60000);}
 onModuleDestroy(){clearInterval(this.timer);}
 async evaluate(tx:Prisma.TransactionClient,explorerId:string){
  const [weather,health,activity,hazards,position]=await Promise.all([
   tx.weatherObservation.findFirst({where:{explorerId},orderBy:[{observedAt:'desc'},{receivedAt:'desc'},{id:'desc'}]}),
   tx.healthRecord.findFirst({where:{explorerId,OR:[{source:'MANUAL'},{fatigueLevel:{not:null}},{hydrationLevel:{not:null}}]},orderBy:[{recordedAt:'desc'},{id:'desc'}]}),
   tx.explorerActivity.findFirst({where:{explorerId,activityType:{not:'STEPS'}},orderBy:[{recordedAt:'desc'},{id:'desc'}]}),
   tx.environmentalEvent.findMany({where:{explorerId,status:'ACTIVE'}}),
   tx.location.findFirst({where:{explorerId},orderBy:[{recordedAt:'desc'},{id:'desc'}]})
  ]);
  const weatherLocationMatches=!weather||!position||weather.provider==='MQTT device'||(weather.latitude!==null&&weather.longitude!==null&&Math.abs(weather.latitude-position.latitude)<=.01&&Math.abs(weather.longitude-position.longitude)<=.01);
  const result=evaluateRisk({weather,health,activity,hazards,weatherLocationMatches},new Date());
  return tx.riskAssessment.create({data:{explorerId,...result,source:'DERIVED'}});
 }
 async mutate<T>(explorerId:string,eventType:string,work:(tx:Prisma.TransactionClient)=>Promise<T>){
  const result=await this.db.$transaction(async tx=>{await lockExplorer(tx,explorerId);const value=await work(tx);await this.evaluate(tx,explorerId);return value;},{timeout:15000});
  await this.gateway.publish(explorerId,eventType).catch(()=>undefined);
  return result;
 }
 async recalculate(explorerId:string){
  const value=await this.db.$transaction(async tx=>{await lockExplorer(tx,explorerId);return this.evaluate(tx,explorerId);},{timeout:15000});
  await this.gateway.publish(explorerId,'risk.updated').catch(()=>undefined);return value;
 }
 async current(explorerId:string){
  const latest=await this.db.riskAssessment.findFirst({where:{explorerId},orderBy:[{calculatedAt:'desc'},{id:'desc'}]});
  return !latest||latest.configVersion!==RISK_CONFIG.version||Date.now()-latest.calculatedAt.getTime()>60000?this.recalculate(explorerId):latest;
 }
 async age(){
  if(this.running)return;this.running=true;
  try{let cursor:string|undefined;for(;;){const profiles=await this.db.explorerProfile.findMany({where:{user:{isActive:true}},orderBy:{id:'asc'},take:100,...(cursor?{cursor:{id:cursor},skip:1}:{})});for(const p of profiles)await this.current(p.id);if(profiles.length<100)break;cursor=profiles.at(-1)!.id;}}
  finally{this.running=false;}
 }
}
