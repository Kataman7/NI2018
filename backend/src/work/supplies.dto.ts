import {ApiProperty,ApiPropertyOptional,PartialType} from '@nestjs/swagger';
import {IsIn,IsInt,IsNumber,IsString,IsUUID,Matches,Max,MaxLength,Min,ValidateIf} from 'class-validator';
import {supplied} from './tasks.dto';
export const units={WATER:'L',FOOD:'portion',ENERGY:'Wh'} as const;
export class SupplyAmounts {
 @ApiProperty() @IsNumber({maxDecimalPlaces:4}) @Min(0) @Max(1000000) currentQuantity!:number;
 @ApiProperty() @IsNumber({maxDecimalPlaces:4}) @Min(.0001) @Max(1000000) capacity!:number;
 @ApiPropertyOptional({minimum:0,maximum:100,default:20}) @ValidateIf(supplied) @IsInt() @Min(0) @Max(100) lowStockPercent?:number;
}
export class SupplyDto extends SupplyAmounts {
 @ApiProperty({enum:Object.keys(units)}) @IsIn(Object.keys(units)) type!:keyof typeof units;
 @ApiProperty({enum:Object.values(units)}) @IsIn(Object.values(units)) unit!:string;
}
export class SupplyPatch extends PartialType(SupplyAmounts,{skipNullProperties:false}){}
export class ConsumeDto {
 @ApiProperty({format:'uuid'}) @IsUUID() key!:string;
 @ApiProperty() @IsNumber({maxDecimalPlaces:4}) @Min(.0001) @Max(1000000) amount!:number;
 @ApiProperty({enum:Object.values(units)}) @IsIn(Object.values(units)) unit!:string;
}
export class SupplyView {
 @ApiProperty() id!:string;
 @ApiProperty() type!:string;
 @ApiProperty() unit!:string;
 @ApiProperty({type:Number}) currentQuantity!:number;
 @ApiProperty({type:Number}) capacity!:number;
 @ApiProperty() lowStockPercent!:number;
 @ApiProperty() low!:boolean;
 @ApiProperty() source!:string;
 @ApiProperty({format:'date-time'}) updatedAt!:string;
}
export class ConsumptionView {
 @ApiProperty() id!:string;
 @ApiProperty({type:Number}) amount!:number;
 @ApiProperty() unit!:string;
 @ApiProperty() source!:string;
 @ApiProperty({format:'date-time'}) recordedAt!:string;
}
export class ConsumptionPage {
 @ApiProperty({type:[ConsumptionView]}) items!:ConsumptionView[];
 @ApiProperty({type:String,nullable:true}) nextCursor!:string|null;
}
export class RobotDto {
 @ApiProperty() @IsString() @Matches(/\S/) @MaxLength(120) name!:string;
 @ApiProperty({enum:['UNKNOWN','READY','IN_USE','OFFLINE','MAINTENANCE']}) @IsIn(['UNKNOWN','READY','IN_USE','OFFLINE','MAINTENANCE']) status!:string;
 @ApiPropertyOptional({type:Number,nullable:true}) @ValidateIf((_,v:unknown)=>v!=null) @IsNumber() @Min(0) @Max(100) batteryLevel?:number|null;
 @ApiPropertyOptional({type:Number,nullable:true}) @ValidateIf((_,v:unknown)=>v!=null) @IsNumber() @Min(-90) @Max(90) latitude?:number|null;
 @ApiPropertyOptional({type:Number,nullable:true}) @ValidateIf((_,v:unknown)=>v!=null) @IsNumber() @Min(-180) @Max(180) longitude?:number|null;
 @ApiProperty({enum:['MANUAL','SIMULATED']}) @IsIn(['MANUAL','SIMULATED']) source!:'MANUAL'|'SIMULATED';
}
export class RobotPatch extends PartialType(RobotDto,{skipNullProperties:false}){}
export class RobotView extends RobotDto {
 @ApiProperty() id!:string;
 @ApiProperty({format:'date-time'}) lastUpdatedAt!:string;
}
export class RobotPage {
 @ApiProperty({type:[RobotView]}) items!:RobotView[];
 @ApiProperty({type:String,nullable:true}) nextCursor!:string|null;
}
