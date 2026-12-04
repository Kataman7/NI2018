import {RiskService} from './risk.service';
import { Body, ConflictException, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards, NotFoundException, BadRequestException } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth.guard';
import { AuthRequest } from '../common/http';
import { PrismaService } from '../prisma.service';
import { ScopeService, observed, page, freshness, lockExplorer } from './scope.service';
import { ScopeQuery, HistoryQuery, LocationDto, LocationView, LocationCurrent, LocationPage, DestinationDto, DestinationPatch, DestinationView } from './field.dto';
@ApiTags('Location and itinerary') @ApiBearerAuth() @UseGuards(AuthGuard) @Controller()
export class LocationController {
 constructor(private db:PrismaService,private scope:ScopeService,private risk:RiskService) {}
 @Post('locations') @ApiCreatedResponse({type:LocationView})
 async create(@Req() req:AuthRequest,@Body() dto:LocationDto) {
   const explorerId=this.scope.own(req.principal), recordedAt=observed(dto.recordedAt);
   return this.risk.mutate(explorerId,'explorer.location.updated',async tx=>{return tx.location.create({data:{...dto,explorerId,recordedAt}});});
 }
 @Get('locations/current') @ApiOkResponse({type:LocationCurrent})
 async current(@Req() req:AuthRequest,@Query() query:ScopeQuery) {
   const explorerId=await this.scope.read(req.principal,query.explorerId,'location');
   const location=await this.db.location.findFirst({where:{explorerId},orderBy:[{recordedAt:'desc'},{id:'desc'}]});
   return {location,freshness:freshness(location?.recordedAt,15*60000)};
 }
 @Get('locations/history') @ApiOkResponse({type:LocationPage})
 async history(@Req() req:AuthRequest,@Query() query:HistoryQuery) {
   const explorerId=await this.scope.read(req.principal,query.explorerId,'location');
   return page(await this.db.location.findMany({where:{explorerId},orderBy:[{recordedAt:'desc'},{id:'desc'}],take:query.limit+1,...(query.cursor?{cursor:{id:query.cursor},skip:1}:{})}),query.limit);
 }
 @Get('destinations') @ApiOkResponse({type:[DestinationView]})
 async destinations(@Req() req:AuthRequest,@Query() query:ScopeQuery) {
   const explorerId=await this.scope.read(req.principal,query.explorerId,'itinerary');
   return this.db.destination.findMany({where:{explorerId},orderBy:[{order:'asc'},{id:'asc'}],take:100});
 }
 @Post('destinations') @ApiCreatedResponse({type:DestinationView})
 async add(@Req() req:AuthRequest,@Body() dto:DestinationDto) {
   const explorerId=this.scope.own(req.principal);
   return this.db.$transaction(async tx=>{await lockExplorer(tx,explorerId); if(await tx.destination.count({where:{explorerId}})>=100) throw new BadRequestException('An itinerary can contain at most 100 destinations.'); return tx.destination.create({data:{...dto,explorerId}});});
 }
 @Patch('destinations/:id') @ApiOkResponse({type:DestinationView})
 async update(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string,@Body() dto:DestinationPatch) {
   const explorerId=this.scope.own(req.principal);
   const item=await this.db.destination.findFirst({where:{id,explorerId}});if(!item)throw new NotFoundException();
   return this.db.destination.update({where:{id},data:dto});
 }
 @Delete('destinations/:id') @ApiOkResponse({type:DestinationView})
 async remove(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string) {
   const explorerId=this.scope.own(req.principal);
   return this.db.$transaction(async tx=>{
     await lockExplorer(tx,explorerId);
     const item=await tx.destination.findFirst({where:{id,explorerId}});
     if(!item)throw new NotFoundException();
     if(await tx.mission.findFirst({where:{destinationId:id,explorerId}}))throw new ConflictException('This destination belongs to a mission.');
     return tx.destination.delete({where:{id}});
   });
 }
}
