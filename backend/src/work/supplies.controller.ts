import {Body,Controller,Get,Param,ParseUUIDPipe,Patch,Post,Query,Req,UseGuards} from '@nestjs/common';
import {ApiBearerAuth,ApiCreatedResponse,ApiOkResponse,ApiTags} from '@nestjs/swagger';
import {AuthGuard} from '../auth.guard';
import {AuthRequest} from '../common/http';
import {HistoryQuery,ScopeQuery} from '../field/field.dto';
import {ScopeService} from '../field/scope.service';
import {ConsumeDto,ConsumptionPage,ConsumptionView,RobotDto,RobotPage,RobotPatch,RobotView,SupplyDto,SupplyPatch,SupplyView} from './supplies.dto';
import {SuppliesService} from './supplies.service';
@ApiTags('Supplies and virtual robots') @ApiBearerAuth() @UseGuards(AuthGuard) @Controller()
export class SuppliesController {
 constructor(private scope:ScopeService,private supplies:SuppliesService){}
 @Get('resources') @ApiOkResponse({type:[SupplyView]})
 async list(@Req() req:AuthRequest,@Query() q:ScopeQuery){return this.supplies.list(await this.scope.read(req.principal,q.explorerId,'resources'));}
 @Post('resources') @ApiCreatedResponse({type:SupplyView})
 create(@Req() req:AuthRequest,@Body() dto:SupplyDto){return this.supplies.save(this.scope.own(req.principal),dto);}
 @Patch('resources/:id') @ApiOkResponse({type:SupplyView})
 update(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string,@Body() dto:SupplyPatch){return this.supplies.save(this.scope.own(req.principal),dto,id);}
 @Post('resources/:id/consumptions') @ApiCreatedResponse({type:ConsumptionView})
 consume(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string,@Body() dto:ConsumeDto){return this.supplies.consume(this.scope.own(req.principal),id,dto);}
 @Get('resources/:id/consumptions') @ApiOkResponse({type:ConsumptionPage})
 async history(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string,@Query() q:HistoryQuery){return this.supplies.history(await this.scope.read(req.principal,q.explorerId,'consumption'),id,q.limit,q.cursor);}
 @Get('robots') @ApiOkResponse({type:RobotPage})
 async robots(@Req() req:AuthRequest,@Query() q:HistoryQuery){return this.supplies.robots(await this.scope.read(req.principal,q.explorerId,'robots'),q.limit,q.cursor);}
 @Post('robots') @ApiCreatedResponse({type:RobotView})
 robot(@Req() req:AuthRequest,@Body() dto:RobotDto){return this.supplies.robot(this.scope.own(req.principal),dto);}
 @Patch('robots/:id') @ApiOkResponse({type:RobotView})
 updateRobot(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string,@Body() dto:RobotPatch){return this.supplies.robot(this.scope.own(req.principal),dto,id);}
 @Post('robots/:id/simulate') @ApiCreatedResponse({type:RobotView})
 simulate(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string){return this.supplies.simulate(this.scope.own(req.principal),id);}
}
