import {Controller,Get,Post,Query,Req,UseGuards} from '@nestjs/common';
import {ApiBearerAuth,ApiOkResponse,ApiCreatedResponse,ApiTags} from '@nestjs/swagger';
import {AuthGuard} from '../auth.guard';
import {AuthRequest} from '../common/http';
import {ScopeService,page,freshness} from './scope.service';
import {ScopeQuery,HistoryQuery} from './field.dto';
import {RiskService} from './risk.service';
import {WeatherService} from './weather.service';
import {PrismaService} from '../prisma.service';
import {RiskView,RiskPage,DashboardView} from './risk.dto';
@ApiTags('Risk and cockpit') @ApiBearerAuth() @UseGuards(AuthGuard) @Controller()
export class RiskController {
 constructor(private db:PrismaService,private scope:ScopeService,private risk:RiskService,private weather:WeatherService){}
 @Get('risk/current') @ApiOkResponse({type:RiskView})
 async current(@Req() req:AuthRequest,@Query() q:ScopeQuery){return this.risk.current(await this.scope.read(req.principal,q.explorerId,'risk'));}
 @Get('risk/history') @ApiOkResponse({type:RiskPage})
 async history(@Req() req:AuthRequest,@Query() q:HistoryQuery){const explorerId=await this.scope.read(req.principal,q.explorerId,'risk');return page(await this.db.riskAssessment.findMany({where:{explorerId},orderBy:[{calculatedAt:'desc'},{id:'desc'}],take:q.limit+1,...(q.cursor?{cursor:{id:q.cursor},skip:1}:{})}),q.limit);}
 @Post('risk/recalculate') @ApiCreatedResponse({type:RiskView})
 async recalculate(@Req() req:AuthRequest){return this.risk.recalculate(this.scope.own(req.principal));}
 @Get('dashboard/overview') @ApiOkResponse({type:DashboardView})
 async dashboard(@Req() req:AuthRequest,@Query() q:ScopeQuery){
  const explorerId=await this.scope.read(req.principal,q.explorerId,'dashboard');
  const [location,weather,health,activity,risk]=await Promise.all([
   this.db.location.findFirst({where:{explorerId},orderBy:[{recordedAt:'desc'},{id:'desc'}]}),this.weather.snapshot(explorerId),
   this.db.healthRecord.findFirst({where:{explorerId},orderBy:[{recordedAt:'desc'},{id:'desc'}]}),
   this.db.explorerActivity.findFirst({where:{explorerId},orderBy:[{recordedAt:'desc'},{id:'desc'}]}),this.risk.current(explorerId)
  ]);
  return {position:{location,freshness:freshness(location?.recordedAt,900000)},weather,health,healthFreshness:freshness(health?.recordedAt,7200000),activity,risk,unavailable:['tasks','readiness','resources','robots'],sosAvailable:req.principal.role==='EXPLORER',asOf:new Date()};
 }
}
