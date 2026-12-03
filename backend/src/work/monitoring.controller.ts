import {Controller,ForbiddenException,Get,Query,Req,UseGuards} from '@nestjs/common';
import {ApiBearerAuth,ApiOkResponse,ApiTags} from '@nestjs/swagger';
import {AuthGuard} from '../auth.guard';
import {AuthRequest} from '../common/http';
import {HistoryQuery} from '../field/field.dto';
import {ScopeService,page} from '../field/scope.service';
import {PrismaService} from '../prisma.service';
import {ExplorerPage,WorkOverview} from './monitoring.dto';
import {missingReport} from './monitoring.service';
import {DepartureService} from './departure.service';
import {SuppliesService} from './supplies.service';
import {taskView} from './tasks.service';

@ApiTags('Monitoring') @ApiBearerAuth() @UseGuards(AuthGuard) @Controller()
export class MonitoringController{
 constructor(private db:PrismaService,private scope:ScopeService,private departure:DepartureService,private supplies:SuppliesService){}
 @Get('monitoring/explorers') @ApiOkResponse({type:ExplorerPage})
 async explorers(@Req() req:AuthRequest,@Query() q:HistoryQuery){
  const p=req.principal;
  if(p.role==='EXPLORER')throw new ForbiddenException('Staff account required.');
  const now=new Date();
  const rows=await this.db.$transaction(async tx=>{
   await tx.auditLog.create({data:{userId:p.userId,action:'monitoring.list',entityType:'ExplorerProfile'}});
   return tx.explorerProfile.findMany({where:{user:{isActive:true,role:'EXPLORER'},...(p.role==='COMMAND_CENTER'?{assignments:{some:{operatorId:p.userId,revokedAt:null}}}:{})},
    orderBy:{id:'asc'},take:q.limit+1,...(q.cursor?{cursor:{id:q.cursor},skip:1}:{}),
    include:{user:{select:{firstName:true,lastName:true}},activities:{where:{source:'MANUAL',recordedAt:{lte:now}},orderBy:{recordedAt:'desc'},take:1}}});
  });
  return page(rows.map(r=>({id:r.id,...r.user,expeditionName:r.expeditionName,lastReportAt:r.activities[0]?.recordedAt??null,missingReport:missingReport(now,r.activities[0]?.recordedAt??r.createdAt)})),q.limit);
 }
 @Get('work/overview') @ApiOkResponse({type:WorkOverview})
 async overview(@Req() req:AuthRequest){
  const explorerId=this.scope.own(req.principal);
  const [occurrence,trips,supplies,robots,activeIncidents]=await Promise.all([
   this.db.taskOccurrence.findFirst({where:{completedAt:null,task:{explorerId,status:{in:['PENDING','IN_PROGRESS']}}},orderBy:[{scheduledAt:'asc'},{id:'asc'}],include:{task:true}}),
   this.departure.list(explorerId,1),this.supplies.list(explorerId),this.supplies.robots(explorerId,3),
   this.db.emergency.count({where:{explorerId,status:{in:['ACTIVE','ACKNOWLEDGED']}}})
  ]);
  return {nextTask:occurrence?taskView({...occurrence.task,occurrences:[occurrence]}):null,readiness:trips.items[0]?.readiness??null,supplies,robots:robots.items,activeIncidents};
 }
}
