import {RiskService} from './risk.service';
import {Body,Controller,Get,Post,Patch,Param,ParseUUIDPipe,Query,Req,UseGuards,BadRequestException,NotFoundException} from '@nestjs/common';
import {ApiBearerAuth,ApiCreatedResponse,ApiOkResponse,ApiTags} from '@nestjs/swagger';
import {AuthGuard} from '../auth.guard';
import {AuthRequest} from '../common/http';
import {PrismaService} from '../prisma.service';
import {ScopeService,observed,page} from './scope.service';
import {HistoryQuery} from './field.dto';
import {HealthDto,HealthView,HealthPage,ActivityDto,ActivityView,ActivityPage,EventDto,EventView,EventPage,EventStatusDto} from './observations.dto';
@ApiTags('Health, activity and environment') @ApiBearerAuth() @UseGuards(AuthGuard) @Controller()
export class ObservationsController {
 constructor(private db:PrismaService,private scope:ScopeService,private risk:RiskService){}
 @Post('health/records') @ApiCreatedResponse({type:HealthView})
 async health(@Req() req:AuthRequest,@Body() dto:HealthDto){
  const explorerId=this.scope.own(req.principal),recordedAt=observed(dto.recordedAt);
  if([dto.heartRate,dto.bodyTemperature,dto.fatigueLevel,dto.hydrationLevel].every(v=>v===undefined))throw new BadRequestException('Enter at least one health measure.');
  return this.risk.mutate(explorerId,'explorer.health.updated',async tx=>{return tx.healthRecord.create({data:{...dto,explorerId,recordedAt,units:{heartRate:'beats/min',bodyTemperature:'C',fatigueLevel:'0-10',hydrationLevel:'0-10'}}});});
 }
 @Get('health/records') @ApiOkResponse({type:HealthPage})
 async healthHistory(@Req() req:AuthRequest,@Query() q:HistoryQuery){const explorerId=await this.scope.read(req.principal,q.explorerId,'health');return page(await this.db.healthRecord.findMany({where:{explorerId},orderBy:[{recordedAt:'desc'},{id:'desc'}],take:q.limit+1,...(q.cursor?{cursor:{id:q.cursor},skip:1}:{})}),q.limit);}
 @Post('activity') @ApiCreatedResponse({type:ActivityView})
 async activity(@Req() req:AuthRequest,@Body() dto:ActivityDto){const explorerId=this.scope.own(req.principal),recordedAt=observed(dto.recordedAt);return this.risk.mutate(explorerId,'explorer.activity.updated',async tx=>{return tx.explorerActivity.create({data:{...dto,explorerId,recordedAt}});});}
 @Get('activity') @ApiOkResponse({type:ActivityPage})
 async activityHistory(@Req() req:AuthRequest,@Query() q:HistoryQuery){const explorerId=await this.scope.read(req.principal,q.explorerId,'activity');return page(await this.db.explorerActivity.findMany({where:{explorerId},orderBy:[{recordedAt:'desc'},{id:'desc'}],take:q.limit+1,...(q.cursor?{cursor:{id:q.cursor},skip:1}:{})}),q.limit);}
 @Post('environmental/events') @ApiCreatedResponse({type:EventView})
 async event(@Req() req:AuthRequest,@Body() dto:EventDto){const explorerId=this.scope.own(req.principal),observedAt=observed(dto.observedAt);return this.risk.mutate(explorerId,'environmental.alert.created',async tx=>{
   const item=await tx.environmentalEvent.create({data:{...dto,explorerId,observedAt}});
   const staff=await tx.explorerAssignment.findMany({where:{explorerId,revokedAt:null,operator:{isActive:true}},select:{operatorId:true}});
   for(const userId of new Set([req.principal.userId,...staff.map(a=>a.operatorId)]))await tx.notification.create({data:{userId,title:'Environmental report',message:'A scoped environmental report is available.',type:'environmental.alert.created',severity:dto.severity,entityId:item.id,deliveries:{create:{}}}});
   return item;
  });}
 @Get('environmental/events') @ApiOkResponse({type:EventPage})
 async eventHistory(@Req() req:AuthRequest,@Query() q:HistoryQuery){const explorerId=await this.scope.read(req.principal,q.explorerId,'environment');return page(await this.db.environmentalEvent.findMany({where:{explorerId},orderBy:[{observedAt:'desc'},{id:'desc'}],take:q.limit+1,...(q.cursor?{cursor:{id:q.cursor},skip:1}:{})}),q.limit);}
 @Patch('environmental/events/:id') @ApiOkResponse({type:EventView})
 async resolve(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string,@Body() dto:EventStatusDto){
  const item=await this.db.environmentalEvent.findUnique({where:{id}});if(!item)throw new NotFoundException();
  await this.scope.read(req.principal,item.explorerId,'environment');
  return this.risk.mutate(item.explorerId,'environmental.alert.updated',async tx=>{await tx.auditLog.create({data:{userId:req.principal.userId,action:'environment.resolve',entityType:'EnvironmentalEvent',entityId:id}});return tx.environmentalEvent.update({where:{id},data:{status:dto.status}});});
 }
}
