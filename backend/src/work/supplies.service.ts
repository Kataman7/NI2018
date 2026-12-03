import {BadRequestException,ConflictException,Injectable,NotFoundException} from '@nestjs/common';
import {PrismaService} from '../prisma.service';
import {Prisma} from '../generated/prisma/client';
import {lockExplorer,page} from '../field/scope.service';
import {ConsumeDto,RobotDto,RobotPatch,SupplyDto,SupplyPatch,units} from './supplies.dto';

type Resource=Prisma.ResourceGetPayload<object>;
const low=(r:Resource)=>r.currentQuantity.mul(100).lte(r.capacity.mul(r.lowStockPercent));
const stock=(r:Resource)=>({...r,currentQuantity:Number(r.currentQuantity),capacity:Number(r.capacity),low:low(r)});
const consumption=(r:Prisma.ResourceConsumptionGetPayload<object>)=>({...r,amount:Number(r.amount)});
@Injectable()
export class SuppliesService {
 constructor(private db:PrismaService){}
 async list(explorerId:string){return (await this.db.resource.findMany({where:{explorerId},orderBy:{type:'asc'},take:100})).map(stock);}
 private async requireResource(tx:Prisma.TransactionClient,explorerId:string,id:string){
  const r=await tx.resource.findFirst({where:{id,explorerId}});
  if(!r)throw new NotFoundException('Supply not found.');
  return r;
 }
 private async alert(tx:Prisma.TransactionClient,value:Resource,before:Resource|null){
  if(!low(value)||(before&&low(before)))return;
  const owner=await tx.explorerProfile.findUniqueOrThrow({where:{id:value.explorerId},select:{userId:true}});
  await tx.notification.create({data:{userId:owner.userId,type:'resource.low',entityId:value.id,title:'Low supply',message:value.type+' stock reached its configured threshold.',severity:'WARNING',deliveries:{create:{}}}});
 }
 async save(explorerId:string,dto:SupplyDto|SupplyPatch,id?:string){
  return this.db.$transaction(async tx=>{
   await lockExplorer(tx,explorerId);
   const before=id?await this.requireResource(tx,explorerId,id):null;
   const quantity=dto.currentQuantity===undefined?before!.currentQuantity:new Prisma.Decimal(dto.currentQuantity);
   const capacity=dto.capacity===undefined?before!.capacity:new Prisma.Decimal(dto.capacity);
   if(quantity.gt(capacity))throw new BadRequestException('Stock cannot exceed capacity.');
   let value:Resource;
   if(before){
    value=await tx.resource.update({where:{id:before.id},data:{currentQuantity:quantity,capacity,lowStockPercent:dto.lowStockPercent,source:'MANUAL'}});
   }else{
    const {type,unit}=dto as SupplyDto;
    if(units[type]!==unit)throw new BadRequestException('Select the required unit for this supply.');
    if(await tx.resource.findFirst({where:{explorerId,type}}))throw new ConflictException('This supply already exists.');
    value=await tx.resource.create({data:{explorerId,type,unit,source:'MANUAL',currentQuantity:quantity,capacity,lowStockPercent:dto.lowStockPercent}});
   }
   await this.alert(tx,value,before);
   return stock(value);
  });
 }
 async consume(explorerId:string,id:string,dto:ConsumeDto){
  return this.db.$transaction(async tx=>{
   await lockExplorer(tx,explorerId);
   const before=await this.requireResource(tx,explorerId,id),key=dto.key.toLowerCase(),amount=new Prisma.Decimal(dto.amount);
   const prior=await tx.resourceConsumption.findUnique({where:{resourceId_idempotencyKey:{resourceId:id,idempotencyKey:key}}});
   if(prior){
    if(prior.unit!==dto.unit||!prior.amount.eq(amount))throw new ConflictException('This reference already belongs to a different consumption.');
    return consumption(prior);
   }
   if(dto.unit!==before.unit)throw new BadRequestException('Consumption must use the supply unit.');
   if(before.currentQuantity.lt(amount))throw new ConflictException('Insufficient stock.');
   const value=await tx.resource.update({where:{id},data:{currentQuantity:{decrement:amount}}});
   const record=await tx.resourceConsumption.create({data:{resourceId:id,idempotencyKey:key,amount,unit:dto.unit,source:'MANUAL',recordedAt:new Date()}});
   await this.alert(tx,value,before);
   return consumption(record);
  });
 }
 async history(explorerId:string,id:string,limit:number,cursor?:string){
  await this.requireResource(this.db,explorerId,id);
  const rows=await this.db.resourceConsumption.findMany({where:{resourceId:id},orderBy:[{recordedAt:'desc'},{id:'desc'}],take:limit+1,...(cursor?{cursor:{id:cursor},skip:1}:{})});
  return page(rows.map(consumption),limit);
 }
 async robots(explorerId:string,limit:number,cursor?:string){
  return page(await this.db.robot.findMany({where:{explorerId},orderBy:[{lastUpdatedAt:'desc'},{id:'desc'}],take:limit+1,...(cursor?{cursor:{id:cursor},skip:1}:{})}),limit);
 }
 async robot(explorerId:string,dto:RobotDto|RobotPatch,id?:string){
  return this.db.$transaction(async tx=>{
   await lockExplorer(tx,explorerId);
   const old=id?await tx.robot.findFirst({where:{id,explorerId}}):null;
   if(id&&!old)throw new NotFoundException('Virtual robot not found.');
   const latitude=dto.latitude===undefined?old?.latitude:dto.latitude;
   const longitude=dto.longitude===undefined?old?.longitude:dto.longitude;
   if((latitude==null)!==(longitude==null))throw new BadRequestException('Provide both coordinates or leave both blank.');
   const data={...dto,name:dto.name?.trim(),lastUpdatedAt:new Date()};
   if(old)return tx.robot.update({where:{id:old.id},data});
   const input=dto as RobotDto;
   return tx.robot.create({data:{...input,...data,name:input.name.trim(),source:input.source,explorerId}});
  });
 }
 async simulate(explorerId:string,id:string){
  return this.db.$transaction(async tx=>{
   await lockExplorer(tx,explorerId);
   const old=await tx.robot.findFirst({where:{id,explorerId}});
   if(!old)throw new NotFoundException('Virtual robot not found.');
   if(old.source!=='SIMULATED')throw new ConflictException('Enable simulated provenance before running a simulation.');
   const batteryLevel=Math.max(0,(old.batteryLevel??100)-5);
   return tx.robot.update({where:{id},data:{batteryLevel,status:batteryLevel===0?'OFFLINE':'IN_USE',lastUpdatedAt:new Date()}});
  });
 }
}
