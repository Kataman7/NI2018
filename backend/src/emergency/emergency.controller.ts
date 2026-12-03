import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth.guard';
import { AuthRequest } from '../common/http';
import { HistoryQuery } from '../field/field.dto';
import { EmergencyService } from './emergency.service';
import { IncidentPage, IncidentView, ReasonDto, SosDto } from './emergency.dto';

@ApiTags('Emergencies') @ApiBearerAuth() @UseGuards(AuthGuard) @Controller('emergencies')
export class EmergencyController {
  constructor(private incidents:EmergencyService){}
  @Post() @ApiCreatedResponse({type:IncidentView})
  submit(@Req() req:AuthRequest,@Body() dto:SosDto){return this.incidents.submit(req.principal,dto);}
  @Get() @ApiOkResponse({type:IncidentPage})
  list(@Req() req:AuthRequest,@Query() q:HistoryQuery){return this.incidents.list(req.principal,q.limit,q.cursor);}
  @Get('by-key/:key') @ApiOkResponse({type:IncidentView})
  byKey(@Req() req:AuthRequest,@Param('key',ParseUUIDPipe) key:string){return this.incidents.byKey(req.principal,key);}
  @Get(':id') @ApiOkResponse({type:IncidentView})
  get(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string){return this.incidents.get(req.principal,id);}
  @Patch(':id/acknowledge') @ApiOkResponse({type:IncidentView})
  acknowledge(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string){return this.incidents.transition(req.principal,id,'ACKNOWLEDGED');}
  @Patch(':id/resolve') @ApiOkResponse({type:IncidentView})
  resolve(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string,@Body() dto:ReasonDto){return this.incidents.transition(req.principal,id,'RESOLVED',dto.reason);}
  @Patch(':id/cancel') @ApiOkResponse({type:IncidentView})
  cancel(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string,@Body() dto:ReasonDto){return this.incidents.transition(req.principal,id,'CANCELLED',dto.reason);}
}
