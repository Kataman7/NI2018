import {Body,Controller,Delete,Get,Param,ParseUUIDPipe,Patch,Post,Query,Req,UseGuards} from '@nestjs/common';
import {ApiBearerAuth,ApiCreatedResponse,ApiOkResponse,ApiProperty,ApiTags} from '@nestjs/swagger';
import {AuthGuard} from '../auth.guard';
import {AuthRequest} from '../common/http';
import {ScopeQuery,HistoryQuery} from '../field/field.dto';
import {ScopeService} from '../field/scope.service';
import {GearDto,GearPatch,GearView,ItemDto,ItemPatch,TripDto,TripPatch,TripView} from './departure.dto';
import {DepartureService} from './departure.service';
class GearPage {
 @ApiProperty({type:[GearView]}) items!:GearView[];
 @ApiProperty({type:String,nullable:true}) nextCursor!:string|null;
}
class TripPage {
 @ApiProperty({type:[TripView]}) items!:TripView[];
 @ApiProperty({type:String,nullable:true}) nextCursor!:string|null;
}
@ApiTags('Departure') @ApiBearerAuth() @UseGuards(AuthGuard) @Controller()
export class DepartureController{
 constructor(private scope:ScopeService,private departure:DepartureService){}
 @Get('equipment') @ApiOkResponse({type:GearPage})
 async gear(@Req() req:AuthRequest,@Query() q:HistoryQuery){return this.departure.gear(await this.scope.read(req.principal,q.explorerId,'equipment'),q.limit,q.cursor);}
 @Post('equipment') @ApiCreatedResponse({type:GearView})
 addGear(@Req() req:AuthRequest,@Body() dto:GearDto){return this.departure.saveGear(this.scope.own(req.principal),dto);}
 @Patch('equipment/:id') @ApiOkResponse({type:GearView})
 updateGear(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string,@Body() dto:GearPatch){return this.departure.saveGear(this.scope.own(req.principal),dto,id);}
 @Delete('equipment/:id') @ApiOkResponse({type:GearView})
 removeGear(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string){return this.departure.removeGear(this.scope.own(req.principal),id);}
 @Get('checklists') @ApiOkResponse({type:TripPage})
 async trips(@Req() req:AuthRequest,@Query() q:HistoryQuery){return this.departure.list(await this.scope.read(req.principal,q.explorerId,'checklist'),q.limit,q.cursor);}
 @Post('checklists') @ApiCreatedResponse({type:TripView})
 addTrip(@Req() req:AuthRequest,@Body() dto:TripDto){return this.departure.saveTrip(this.scope.own(req.principal),dto);}
 @Get('checklists/:id') @ApiOkResponse({type:TripView})
 async trip(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string,@Query() q:ScopeQuery){return this.departure.detail(await this.scope.read(req.principal,q.explorerId,'checklist'),id);}
 @Patch('checklists/:id') @ApiOkResponse({type:TripView})
 updateTrip(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string,@Body() dto:TripPatch){return this.departure.saveTrip(this.scope.own(req.principal),dto,id);}
 @Post('checklists/:id/evaluate') @ApiCreatedResponse({type:TripView})
 evaluate(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string){return this.departure.detail(this.scope.own(req.principal),id,true);}
 @Post('checklists/:id/items') @ApiCreatedResponse({type:TripView})
 addItem(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string,@Body() dto:ItemDto){return this.departure.item(this.scope.own(req.principal),id,dto);}
 @Patch('checklists/:id/items/:itemId') @ApiOkResponse({type:TripView})
 updateItem(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string,@Param('itemId',ParseUUIDPipe) itemId:string,@Body() dto:ItemPatch){return this.departure.item(this.scope.own(req.principal),id,dto,itemId);}
 @Delete('checklists/:id/items/:itemId') @ApiOkResponse({type:TripView})
 removeItem(@Req() req:AuthRequest,@Param('id',ParseUUIDPipe) id:string,@Param('itemId',ParseUUIDPipe) itemId:string){return this.departure.item(this.scope.own(req.principal),id,{},itemId,true);}
}
