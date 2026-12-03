import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsString, IsNumber, Min, Max, IsIn, IsISO8601, IsUUID, IsInt, MaxLength, MinLength, ValidateIf } from 'class-validator';
import { Transform, Type } from 'class-transformer';
const optional = (_:unknown,v:unknown)=>v!==undefined;
export class ScopeQuery {
 @ApiPropertyOptional({format:'uuid'}) @ValidateIf(optional) @IsUUID() explorerId?:string;
}
export class HistoryQuery extends ScopeQuery {
 @ApiPropertyOptional({default:25,minimum:1,maximum:100}) @Type(()=>Number) @IsInt() @Min(1) @Max(100) limit:number=25;
 @ApiPropertyOptional({format:'uuid'}) @ValidateIf(optional) @IsUUID() cursor?:string;
}
export class LocationDto {
 @ApiProperty({minimum:-90,maximum:90}) @IsNumber() @Min(-90) @Max(90) latitude!:number;
 @ApiProperty({minimum:-180,maximum:180}) @IsNumber() @Min(-180) @Max(180) longitude!:number;
 @ApiPropertyOptional({minimum:0,maximum:100000}) @ValidateIf(optional) @IsNumber() @Min(0) @Max(100000) accuracy?:number;
 @ApiPropertyOptional({minimum:-12000,maximum:100000}) @ValidateIf(optional) @IsNumber() @Min(-12000) @Max(100000) altitude?:number;
 @ApiProperty({format:'date-time'}) @IsISO8601({strict:true}) recordedAt!:string;
 @ApiProperty({enum:['MANUAL','EXTERNAL','SIMULATED'],description:'EXTERNAL only represents a browser-reported fix; it is not server-verified GPS.'}) @IsIn(['MANUAL','EXTERNAL','SIMULATED']) source!:'MANUAL'|'EXTERNAL'|'SIMULATED';
}
export class LocationView extends LocationDto {
 @ApiProperty() id!:string;
 @ApiProperty() explorerId!:string;
 @ApiProperty({format:'date-time'}) receivedAt!:string;
}
export class LocationCurrent {
 @ApiProperty({type:LocationView,nullable:true}) location!:LocationView|null;
 @ApiProperty({enum:['CURRENT','STALE','MISSING','INVALID']}) freshness!:string;
}
export class LocationPage {
 @ApiProperty({type:[LocationView]}) items!:LocationView[];
 @ApiProperty({type:String,nullable:true}) nextCursor!:string|null;
}
export class DestinationDto {
 @ApiProperty() @Transform(({value}: {value:unknown})=>typeof value==='string'?value.trim():value) @IsString() @MinLength(1) @MaxLength(100) name!:string;
 @ApiProperty({enum:['CAMP','HELISURFACE','WAYPOINT']}) @IsIn(['CAMP','HELISURFACE','WAYPOINT']) kind!:string;
 @ApiProperty() @IsNumber() @Min(-90) @Max(90) latitude!:number;
 @ApiProperty() @IsNumber() @Min(-180) @Max(180) longitude!:number;
 @ApiProperty({minimum:0,maximum:10000}) @IsInt() @Min(0) @Max(10000) order!:number;
 @ApiProperty({enum:['MANUAL','SIMULATED']}) @IsIn(['MANUAL','SIMULATED']) source!:'MANUAL'|'SIMULATED';
}
export class DestinationPatch extends PartialType(DestinationDto,{skipNullProperties:false}) {}
export class DestinationView extends DestinationDto {
 @ApiProperty() id!:string;
 @ApiProperty() explorerId!:string;
 @ApiProperty({format:'date-time'}) createdAt!:string;
}
