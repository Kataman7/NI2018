import {ApiProperty,ApiPropertyOptional,PartialType} from '@nestjs/swagger';
import {IsBoolean,IsDateString,IsEnum,IsIn,IsNumber,IsString,IsUUID,Matches,Max,MaxLength,Min,ValidateIf} from 'class-validator';
import {EquipmentStatus} from '../generated/prisma/enums';
import {supplied} from './tasks.dto';
export const gearKinds=['COMMUNICATION','SAFETY','POWER','OTHER'] as const;
export class GearDto {
 @ApiProperty() @IsString() @Matches(/\S/) @MaxLength(120) name!:string;
 @ApiProperty({enum:gearKinds}) @IsIn(gearKinds) category!:string;
 @ApiProperty({enum:EquipmentStatus}) @IsEnum(EquipmentStatus) status!:EquipmentStatus;
 @ApiPropertyOptional() @ValidateIf(supplied) @IsBoolean() operational?:boolean;
 @ApiPropertyOptional({minimum:0,maximum:100}) @ValidateIf(supplied) @IsNumber() @Min(0) @Max(100) batteryLevel?:number;
 @ApiPropertyOptional({format:'date-time'}) @ValidateIf(supplied) @IsDateString({strict:true}) lastCheckedAt?:string;
 @ApiProperty({enum:['MANUAL','SIMULATED']}) @IsIn(['MANUAL','SIMULATED']) source!:'MANUAL'|'SIMULATED';
}
export class GearPatch extends PartialType(GearDto,{skipNullProperties:false}){}
export class GearView {
 @ApiProperty() id!:string;
 @ApiProperty() name!:string;
 @ApiProperty() category!:string;
 @ApiProperty({enum:EquipmentStatus}) status!:EquipmentStatus;
 @ApiProperty({type:Boolean,nullable:true}) operational!:boolean|null;
 @ApiProperty({type:Number,nullable:true}) batteryLevel!:number|null;
 @ApiProperty({type:String,nullable:true,format:'date-time'}) lastCheckedAt!:string|null;
 @ApiProperty() source!:string;
 @ApiProperty({format:'date-time'}) updatedAt!:string;
}
export class TripDto {
 @ApiProperty() @IsString() @Matches(/\S/) @MaxLength(120) name!:string;
 @ApiProperty({format:'date-time'}) @IsDateString({strict:true}) @Matches(/(?:Z|[+-]\d\d:\d\d)$/) departureAt!:string;
 @ApiProperty({minimum:1,maximum:168}) @IsNumber() @Min(1) @Max(168) durationHours!:number;
 @ApiProperty({enum:['STANDARD','DEMANDING']}) @IsIn(['STANDARD','DEMANDING']) difficulty!:'STANDARD'|'DEMANDING';
}
export class TripPatch extends PartialType(TripDto,{skipNullProperties:false}){}
export class ItemDto {
 @ApiProperty() @IsString() @Matches(/\S/) @MaxLength(120) name!:string;
 @ApiProperty({enum:gearKinds}) @IsIn(gearKinds) category!:string;
 @ApiPropertyOptional({type:String,nullable:true}) @ValidateIf((_,v:unknown)=>v!=null) @IsUUID() equipmentId?:string|null;
 @ApiProperty() @IsBoolean() required!:boolean;
 @ApiPropertyOptional() @ValidateIf(supplied) @IsBoolean() checked?:boolean;
 @ApiPropertyOptional() @ValidateIf(supplied) @IsBoolean() connectorVerified?:boolean;
 @ApiPropertyOptional() @ValidateIf(supplied) @IsNumber() @Min(0) @Max(10000) quantity?:number;
}
export class ItemPatch extends PartialType(ItemDto,{skipNullProperties:false}){}
export class ItemView {
 @ApiProperty() id!:string;
 @ApiProperty() name!:string;
 @ApiProperty() category!:string;
 @ApiProperty({type:String,nullable:true}) equipmentId!:string|null;
 @ApiProperty() required!:boolean;
 @ApiProperty() checked!:boolean;
 @ApiProperty({type:Boolean,nullable:true}) connectorVerified!:boolean|null;
 @ApiProperty({type:Number,nullable:true}) quantity!:number|null;
 @ApiProperty({type:String,nullable:true}) verifiedAt!:string|null;
}
export class RequirementView {
 @ApiProperty() type!:string;
 @ApiProperty() unit!:string;
 @ApiProperty() required!:number;
 @ApiProperty({type:Number,nullable:true}) available!:number|null;
}
export class ReadinessView {
 @ApiProperty() ready!:boolean;
 @ApiProperty() version!:string;
 @ApiProperty({type:[String]}) blockers!:string[];
 @ApiProperty() completionPercent!:number;
 @ApiProperty({type:[RequirementView]}) provisions!:RequirementView[];
 @ApiProperty({format:'date-time'}) evaluatedAt!:string;
}
export class TripView {
 @ApiProperty() id!:string;
 @ApiProperty() name!:string;
 @ApiProperty({type:String,nullable:true,format:'date-time'}) departureAt!:string|null;
 @ApiProperty({type:Number,nullable:true}) durationHours!:number|null;
 @ApiProperty({type:String,nullable:true}) difficulty!:string|null;
 @ApiProperty({type:[ItemView]}) items!:ItemView[];
 @ApiProperty({type:ReadinessView}) readiness!:ReadinessView;
}
