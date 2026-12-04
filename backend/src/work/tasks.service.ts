import {BadRequestException,ConflictException,Injectable,NotFoundException,OnModuleDestroy,OnModuleInit} from '@nestjs/common';
import {PrismaService} from '../prisma.service';
import {Prisma} from '../generated/prisma/client';
import {lockExplorer} from '../field/scope.service';
import {TaskDto,TaskPatch} from './tasks.dto';
const DAY=86400000;
export const taskView=(task:Prisma.TaskGetPayload<{include:{occurrences:true}}>,now=new Date())=>{
 const {occurrences,...fields}=task;
 const occurrence=occurrences[0]??null;
 return {...fields,occurrence,overdue:!!task.dueAt&&!!occurrence&&!occurrence.completedAt&&task.status!=='CANCELLED'&&occurrence.scheduledAt<now};
};
const pending={where:{completedAt:null},orderBy:{scheduledAt:'asc'},take:1} as const;
@Injectable()
export class TasksService implements OnModuleInit,OnModuleDestroy{
 private timer?:ReturnType<typeof setInterval>;
 private running=false;
 constructor(private db:PrismaService){}
 onModuleInit(){this.timer=setInterval(()=>void this.tick().catch(()=>console.warn('Task scheduling pass unavailable')),15000);}
 onModuleDestroy(){clearInterval(this.timer);}
 async list(explorerId:string,limit:number,cursor?:string){
  const rows=await this.db.task.findMany({where:{explorerId,status:{not:'CANCELLED'}},include:{occurrences:pending},orderBy:[{dueAt:'asc'},{id:'asc'}],take:limit+1,...(cursor?{cursor:{id:cursor},skip:1}:{})});
  return {items:rows.slice(0,limit).map(row=>taskView(row)),nextCursor:rows.length>limit?rows[limit-1]!.id:null};
 }
 async create(explorerId:string,dto:TaskDto){
  const {dueAt,...fields}=dto;
  const due=new Date(dueAt);
  return taskView(await this.db.task.create({data:{...fields,title:dto.title.trim(),explorerId,dueAt:due,occurrences:{create:{scheduledAt:due}}},include:{occurrences:pending}}));
 }
 async requireTask(tx:Prisma.TransactionClient,explorerId:string,id:string){
  const task=await tx.task.findFirst({where:{id,explorerId}});
  if(!task)throw new NotFoundException('Task not found.');
  return task;
 }
 async edit(explorerId:string,id:string,dto:TaskPatch,cancel=false){
  return this.db.$transaction(async tx=>{
   await lockExplorer(tx,explorerId);
   const task=await this.requireTask(tx,explorerId,id);
   if(task.status==='CANCELLED'||task.status==='COMPLETED')throw new ConflictException('This task is closed.');
   const {dueAt,recurrence,...details}=dto;
   const due=dueAt?new Date(dueAt):task.dueAt;
   if(!cancel&&!due&&recurrence!==undefined&&recurrence!=='NONE')throw new BadRequestException('Set a due date for a recurring task.');
   if(!cancel&&(dueAt!==undefined||recurrence!==undefined)&&due){
    if(await tx.taskOccurrence.findFirst({where:{taskId:id,scheduledAt:due,completedAt:{not:null}}}))throw new ConflictException('A completed occurrence already uses that instant.');
    await tx.taskOccurrence.deleteMany({where:{taskId:id,completedAt:null}});
    await tx.taskOccurrence.create({data:{taskId:id,scheduledAt:due}});
   }
   return taskView(await tx.task.update({where:{id},data:{...details,title:dto.title?.trim(),dueAt:due,recurrence,status:cancel?'CANCELLED':undefined},include:{occurrences:pending}}));
  });
 }
 async complete(explorerId:string,id:string,occurrenceId:string){
  return this.db.$transaction(async tx=>{
   await lockExplorer(tx,explorerId);
   const task=await this.requireTask(tx,explorerId,id);
   const occurrence=await tx.taskOccurrence.findFirst({where:{id:occurrenceId,taskId:id}});
   if(!occurrence)throw new NotFoundException('Occurrence not found.');
   if(occurrence.completedAt)return occurrence;
   if(task.status==='CANCELLED')throw new ConflictException('Task was cancelled.');
   const now=new Date();
   const completed=await tx.taskOccurrence.update({where:{id:occurrenceId},data:{completedAt:now}});
   if(task.recurrence==='NONE')await tx.task.update({where:{id},data:{completedAt:now,status:'COMPLETED'}});
   return completed;
  });
 }
 async tick(now=new Date()){
  if(this.running)return;
  this.running=true;
  try{
   const candidates=await this.db.taskOccurrence.findMany({where:{scheduledAt:{lte:now},reminderSentAt:null,task:{dueAt:{not:null},status:{in:['PENDING','IN_PROGRESS']},explorer:{user:{isActive:true}}}},orderBy:[{scheduledAt:'asc'},{id:'asc'}],take:50,include:{task:true}});
   for(const candidate of candidates)await this.db.$transaction(async tx=>{
    await lockExplorer(tx,candidate.task.explorerId);
    const occurrence=await tx.taskOccurrence.findUnique({where:{id:candidate.id},include:{task:{include:{explorer:true}}}});
    if(!occurrence||occurrence.reminderSentAt||occurrence.scheduledAt>now||!['PENDING','IN_PROGRESS'].includes(occurrence.task.status))return;
    const task=occurrence.task;
    if(!occurrence.completedAt)await tx.notification.create({data:{userId:task.explorer.userId,title:'Task due',message:task.title,type:'task.due',severity:'INFO',entityId:task.id,deliveries:{create:{}}}});
    if(task.recurrence!=='NONE'){
     const next=new Date(occurrence.scheduledAt.getTime()+DAY*(task.recurrence==='DAILY'?1:7));
     await tx.taskOccurrence.upsert({where:{taskId_scheduledAt:{taskId:task.id,scheduledAt:next}},create:{taskId:task.id,scheduledAt:next},update:{}});
    }
    await tx.taskOccurrence.update({where:{id:occurrence.id},data:{reminderSentAt:now}});
   });
  }finally{this.running=false;}
 }
}
