import {ApiProperty,ApiPropertyOptional} from '@nestjs/swagger';
import {IsIn,IsNumber,IsISO8601,IsString,MaxLength,MinLength,Min,Max,ValidateIf} from 'class-validator';
import {Transform} from 'class-transformer';
const optional=(_:unknown,v:unknown)=>v!==undefined;
export class ObservationDto {
 @ApiProperty({format:'date-time'}) @IsISO8601({strict:true}) recordedAt!:string;
 @ApiProperty({enum:['MANUAL','SIMULATED']}) @IsIn(['MANUAL','SIMULATED']) source!:'MANUAL'|'SIMULATED';
}
export class HealthDto extends ObservationDto {
 @ApiPropertyOptional({minimum:20,maximum:300,description:'beats/min'}) @ValidateIf(optional) @IsNumber() @Min(20) @Max(300) heartRate?:number;
 @ApiPropertyOptional({minimum:25,maximum:45,description:'degrees Celsius'}) @ValidateIf(optional) @IsNumber() @Min(25) @Max(45) bodyTemperature?:number;
 @ApiPropertyOptional({minimum:0,maximum:10,description:'0 rested, 10 maximum reported fatigue'}) @ValidateIf(optional) @IsNumber() @Min(0) @Max(10) fatigueLevel?:number;
 @ApiPropertyOptional({minimum:0,maximum:10,description:'0 very poorly hydrated, 10 well hydrated; subjective report'}) @ValidateIf(optional) @IsNumber() @Min(0) @Max(10) hydrationLevel?:number;
}
export class ActivityDto extends ObservationDto {
 @ApiProperty({enum:['CHECK_IN','WALKING','RESTING','WORKING']}) @IsIn(['CHECK_IN','WALKING','RESTING','WORKING']) activityType!:string;
}
export class EventDto {
 @ApiProperty({enum:['EXTREME_HEAT','STORM','HIGH_WIND','LOW_HUMIDITY','WILDLIFE','SNAKE','OTHER']}) @IsIn(['EXTREME_HEAT','STORM','HIGH_WIND','LOW_HUMIDITY','WILDLIFE','SNAKE','OTHER']) type!:'EXTREME_HEAT'|'STORM'|'HIGH_WIND'|'LOW_HUMIDITY'|'WILDLIFE'|'SNAKE'|'OTHER';
 @ApiProperty({enum:['INFO','WARNING','DANGER','CRITICAL']}) @IsIn(['INFO','WARNING','DANGER','CRITICAL']) severity!:'INFO'|'WARNING'|'DANGER'|'CRITICAL';
 @ApiProperty() @Transform(({value}:{value:unknown})=>typeof value==='string'?value.trim():value) @IsString() @MinLength(1) @MaxLength(1000) description!:string;
 @ApiProperty({format:'date-time'}) @IsISO8601({strict:true}) observedAt!:string;
 @ApiProperty({enum:['MANUAL','SIMULATED']}) @IsIn(['MANUAL','SIMULATED']) source!:'MANUAL'|'SIMULATED';
}
export class EventStatusDto {
 @ApiProperty({enum:['RESOLVED']}) @IsIn(['RESOLVED']) status!:'RESOLVED';
}
export class HealthView {
 @ApiProperty() id!:string;
 @ApiProperty() explorerId!:string;
 @ApiProperty({type:Number,nullable:true}) heartRate!:number|null;
 @ApiProperty({type:Number,nullable:true}) bodyTemperature!:number|null;
 @ApiProperty({type:Number,nullable:true}) fatigueLevel!:number|null;
 @ApiProperty({type:Number,nullable:true}) hydrationLevel!:number|null;
 @ApiProperty({type:Object,additionalProperties:{type:'string'}}) units!:Record<string,string>;
 @ApiProperty() source!:string;
 @ApiProperty({format:'date-time'}) recordedAt!:string;
 @ApiProperty({format:'date-time'}) receivedAt!:string;
}
export class ActivityView extends ObservationDto {
 @ApiProperty() id!:string;
 @ApiProperty() explorerId!:string;
 @ApiProperty() activityType!:string;
 @ApiProperty({format:'date-time'}) receivedAt!:string;
}
export class EventView {
 @ApiProperty() id!:string;
 @ApiProperty() explorerId!:string;
 @ApiProperty() type!:string;
 @ApiProperty() severity!:string;
 @ApiProperty() description!:string;
 @ApiProperty() source!:string;
 @ApiProperty() status!:string;
 @ApiProperty({format:'date-time'}) observedAt!:string;
}
export class HealthPage {
 @ApiProperty({type:[HealthView]}) items!:HealthView[];
 @ApiProperty({type:String,nullable:true}) nextCursor!:string|null;
}
export class ActivityPage {
 @ApiProperty({type:[ActivityView]}) items!:ActivityView[];
 @ApiProperty({type:String,nullable:true}) nextCursor!:string|null;
}
export class EventPage {
 @ApiProperty({type:[EventView]}) items!:EventView[];
 @ApiProperty({type:String,nullable:true}) nextCursor!:string|null;
}
export class WeatherObservationView {
 @ApiProperty() id!:string;
 @ApiProperty({type:Number,nullable:true}) temperature!:number|null;
 @ApiProperty({type:Number,nullable:true}) humidity!:number|null;
 @ApiProperty({type:Number,nullable:true}) windSpeed!:number|null;
 @ApiProperty({type:Number,nullable:true}) precipitation!:number|null;
 @ApiProperty({type:Number,nullable:true}) latitude!:number|null;
 @ApiProperty({type:Number,nullable:true}) longitude!:number|null;
 @ApiProperty() provider!:string;
 @ApiProperty() source!:string;
 @ApiProperty({format:'date-time'}) observedAt!:string;
 @ApiProperty({format:'date-time'}) receivedAt!:string;
 @ApiProperty({type:Object,additionalProperties:{type:'string'}}) units!:Record<string,string>;
}
export class ForecastView {
 @ApiProperty() id!:string;
 @ApiProperty({format:'date-time',description:'Retrieval time; provider model issue time is unavailable.'}) issuedAt!:string;
 @ApiProperty({format:'date-time'}) validAt!:string;
 @ApiProperty() source!:string;
 @ApiProperty() provider!:string;
 @ApiProperty({type:Object,additionalProperties:{type:'number',nullable:true}}) values!:Record<string,number|null>;
 @ApiProperty({type:Object,additionalProperties:{type:'string'}}) units!:Record<string,string>;
}
export class WeatherView {
 @ApiProperty({type:WeatherObservationView,nullable:true}) current!:WeatherObservationView|null;
 @ApiProperty({type:[ForecastView]}) forecast!:ForecastView[];
 @ApiProperty() freshness!:string;
 @ApiProperty({description:'NEVER, FETCHING, SUCCESS, TIMEOUT, RATE_LIMITED, FAILED or NO_LOCATION'}) status!:string;
 @ApiProperty({type:String,nullable:true,format:'date-time'}) attemptedAt!:string|null;
 @ApiProperty({type:String,nullable:true,format:'date-time'}) nextAttemptAt!:string|null;
}
