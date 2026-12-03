import {Body,Controller,Delete,Get,Param,ParseUUIDPipe,Patch,Post,Query,Req,UseGuards} from '@nestjs/common';
import {ApiBearerAuth,ApiCreatedResponse,ApiOkResponse,ApiTags} from '@nestjs/swagger';
import {AuthGuard} from '../auth.guard';
import {AuthRequest} from '../common/http';
import {HistoryQuery} from '../field/field.dto';
import {ScopeService,page} from '../field/scope.service';
import {PrismaService} from '../prisma.service';
import {OccurrencePage,OccurrenceView,TaskDto,TaskPage,TaskPatch,TaskView} from './tasks.dto';
import {TasksService} from './tasks.service';

@ApiTags('Tasks') @ApiBearerAuth() @UseGuards(AuthGuard) @Controller('tasks')
export class TasksController{
 constructor(private scope:ScopeService,private tasks:TasksService,private db:PrismaService){}
 @Get() @ApiOkResponse({type:TaskPage})
 async list(@Req() req:AuthRequest,@Query() q:HistoryQuery){return this.tasks.list(await this.scope.read(req.principal,q.explorerId,'tasks'),q.limit,q.cursor);}
 @Post() @ApiCreatedResponse({type:TaskView})
 create(@Req() req:AuthRequest,@Body() dto:TaskDto){return this.tasks.create(this.scope.own(req.principal),dto);}
 @Patch(':id') @ApiOkResponse({type:TaskView})
 edit(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string,@Body() dto:TaskPatch){return this.tasks.edit(this.scope.own(req.principal),id,dto);}
 @Delete(':id') @ApiOkResponse({type:TaskView})
 cancel(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string){return this.tasks.edit(this.scope.own(req.principal),id,{},true);}
 @Patch(':id/occurrences/:occurrenceId/complete') @ApiOkResponse({type:OccurrenceView})
 complete(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string,@Param('occurrenceId',ParseUUIDPipe) occurrenceId:string){return this.tasks.complete(this.scope.own(req.principal),id,occurrenceId);}
 @Get(':id/occurrences') @ApiOkResponse({type:OccurrencePage})
 async history(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string,@Query() q:HistoryQuery){
  const explorerId=await this.scope.read(req.principal,q.explorerId,'task.occurrences');
  await this.tasks.requireTask(this.db,explorerId,id);
  return page(await this.db.taskOccurrence.findMany({where:{taskId:id},orderBy:[{scheduledAt:'desc'},{id:'desc'}],take:q.limit+1,...(q.cursor?{cursor:{id:q.cursor},skip:1}:{})}),q.limit);
 }
}
