import {BadRequestException,ConflictException,Injectable,NotFoundException} from '@nestjs/common';
import {PrismaService} from '../prisma.service';
import {Prisma} from '../generated/prisma/client';
import {lockExplorer,observed,page} from '../field/scope.service';
import {GearDto,GearPatch,ItemDto,ItemPatch,TripDto,TripPatch} from './departure.dto';
import {readiness,tripInclude} from './readiness';

@Injectable()
export class DepartureService {
 constructor(private db:PrismaService){}
 async gear(explorerId:string,limit:number,cursor?:string){
  return page(await this.db.equipment.findMany({where:{explorerId},take:limit+1,orderBy:{id:'asc'},...(cursor?{cursor:{id:cursor},skip:1}:{})}),limit);
 }
 async saveGear(explorerId:string,dto:GearDto|GearPatch,id?:string){
  const {lastCheckedAt,...fields}=dto;
  const data={...fields,name:fields.name?.trim(),lastCheckedAt:lastCheckedAt?observed(lastCheckedAt):undefined};
  return this.db.$transaction(async tx=>{
   await lockExplorer(tx,explorerId);
   if(!id){
    const create=dto as GearDto;
    return tx.equipment.create({data:{...create,...data,name:create.name.trim(),explorerId}});
   }
   const existing=await tx.equipment.findFirst({where:{id,explorerId}});
   if(!existing)throw new NotFoundException('Equipment not found.');
   if(!lastCheckedAt&&(dto.status!==undefined||dto.batteryLevel!==undefined||dto.operational!==undefined||dto.category!==undefined))data.lastCheckedAt=undefined;
   return tx.equipment.update({where:{id},data:{...data,lastCheckedAt:data.lastCheckedAt??(dto.status!==undefined||dto.batteryLevel!==undefined||dto.operational!==undefined||dto.category!==undefined?null:undefined)}});
  });
 }
 async removeGear(explorerId:string,id:string){
  return this.db.$transaction(async tx=>{
   await lockExplorer(tx,explorerId);
   if(!await tx.equipment.findFirst({where:{id,explorerId}}))throw new NotFoundException('Equipment not found.');
   if(await tx.checklistItem.count({where:{equipmentId:id,explorerId}}))throw new ConflictException('Remove this equipment from checklists first.');
   return tx.equipment.delete({where:{id}});
  });
 }
 private async snapshot(tx:Prisma.TransactionClient,explorerId:string,id:string,persist=false){
  const item=await tx.checklist.findFirst({where:{id,explorerId},include:tripInclude});
  if(!item)throw new NotFoundException('Checklist not found.');
  const stock=await tx.resource.findMany({where:{explorerId}});
  const result=readiness(item,stock,new Date());
  if(persist)await tx.checklist.update({where:{id},data:{status:result.ready?'READY':'BLOCKED',evaluatedAt:result.evaluatedAt,readiness:{...result,evaluatedAt:result.evaluatedAt.toISOString()}}});
  return {...item,items:item.items.map(({equipment,...entry})=>{void equipment;return entry;}),readiness:result,status:result.ready?'READY':'BLOCKED'};
 }
 async list(explorerId:string,limit:number,cursor?:string){
  return this.db.$transaction(async tx=>{
   await lockExplorer(tx,explorerId);
   const rows=await tx.checklist.findMany({where:{explorerId},select:{id:true},orderBy:[{createdAt:'desc'},{id:'desc'}],take:limit+1,...(cursor?{cursor:{id:cursor},skip:1}:{})});
   const current=page(rows,limit);
   return {...current,items:await Promise.all(current.items.map(row=>this.snapshot(tx,explorerId,row.id)))};
  });
 }
 async detail(explorerId:string,id:string,persist=false){
  return this.db.$transaction(async tx=>{await lockExplorer(tx,explorerId);return this.snapshot(tx,explorerId,id,persist);});
 }
 async saveTrip(explorerId:string,dto:TripDto|TripPatch,id?:string){
  const {departureAt,...fields}=dto;
  const data={...fields,name:dto.name?.trim(),departureAt:departureAt?new Date(departureAt):undefined};
  return this.db.$transaction(async tx=>{
   await lockExplorer(tx,explorerId);
   if(id){
    if(!await tx.checklist.findFirst({where:{explorerId,id}}))throw new NotFoundException('Checklist not found.');
    await tx.checklist.update({where:{id},data});
   }else{
    const created=await tx.checklist.create({data:{...data,name:(dto as TripDto).name.trim(),explorerId}});
    id=created.id;
   }
   return this.snapshot(tx,explorerId,id);
  });
 }
 async item(explorerId:string,checklistId:string,dto:ItemDto|ItemPatch,id?:string,remove=false){
  return this.db.$transaction(async tx=>{
   await lockExplorer(tx,explorerId);
   if(!await tx.checklist.findFirst({where:{id:checklistId,explorerId}}))throw new NotFoundException('Checklist not found.');
   const current=id?await tx.checklistItem.findFirst({where:{id,checklistId,explorerId}}):null;
   if(id&&!current)throw new NotFoundException('Checklist item not found.');
   if(dto.equipmentId&&!await tx.equipment.findFirst({where:{id:dto.equipmentId,explorerId}}))throw new NotFoundException('Equipment not found.');
   if(remove&&id){
    await tx.checklistItem.delete({where:{id}});
   }else{
    const changed=dto.equipmentId!==undefined||dto.category!==undefined||dto.quantity!==undefined;
    const data={...dto,name:dto.name?.trim(),checked:dto.checked??(changed?false:undefined),
     verifiedAt:dto.checked===true?new Date():dto.checked===false||changed?null:undefined,
     connectorVerified:dto.connectorVerified??(changed?null:undefined),unit:'unit'};
    if(id)await tx.checklistItem.update({where:{id},data});
    else{
     if(await tx.checklistItem.count({where:{checklistId}})>=100)throw new BadRequestException('A checklist can have up to 100 items.');
     const item=dto as ItemDto;
     await tx.checklistItem.create({data:{...data,name:item.name.trim(),category:item.category,required:item.required,checklistId,explorerId}});
    }
   }
   return this.snapshot(tx,explorerId,checklistId);
  });
 }
}
