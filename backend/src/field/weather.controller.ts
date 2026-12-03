import {Controller,Get,Post,Query,Req,UseGuards} from '@nestjs/common';
import {ApiBearerAuth,ApiOkResponse,ApiCreatedResponse,ApiTags} from '@nestjs/swagger';
import {AuthGuard} from '../auth.guard';
import {AuthRequest} from '../common/http';
import {ScopeService} from './scope.service';
import {ScopeQuery} from './field.dto';
import {WeatherService} from './weather.service';
import {WeatherView} from './observations.dto';
@ApiTags('Weather') @ApiBearerAuth() @UseGuards(AuthGuard) @Controller('weather')
export class WeatherController {
 constructor(private weather:WeatherService,private scope:ScopeService){}
 @Get('current') @ApiOkResponse({type:WeatherView})
 async current(@Req() req:AuthRequest,@Query() q:ScopeQuery){return this.weather.snapshot(await this.scope.read(req.principal,q.explorerId,'weather'));}
 @Get('forecast') @ApiOkResponse({type:WeatherView})
 async forecast(@Req() req:AuthRequest,@Query() q:ScopeQuery){return this.weather.snapshot(await this.scope.read(req.principal,q.explorerId,'weather'));}
 @Post('refresh') @ApiCreatedResponse({type:WeatherView})
 async refresh(@Req() req:AuthRequest){return this.weather.refresh(this.scope.own(req.principal));}
}
