import {ApiProperty} from '@nestjs/swagger';
import {LocationCurrent} from './field.dto';
import {WeatherView,HealthView,ActivityView} from './observations.dto';
export class RiskFactorView {
 @ApiProperty() name!:string;
 @ApiProperty({type:Number,nullable:true}) score!:number|null;
 @ApiProperty() weight!:number;
 @ApiProperty() explanation!:string;
}
export class RiskQualityView {
 @ApiProperty() weather!:string;
 @ApiProperty() health!:string;
 @ApiProperty() activity!:string;
 @ApiProperty({type:[String]}) missing!:string[];
 @ApiProperty() simulated!:boolean;
 @ApiProperty() ignoredHazardCount!:number;
}
export class RiskView {
 @ApiProperty() id!:string;
 @ApiProperty() explorerId!:string;
 @ApiProperty({type:Number,nullable:true}) overallScore!:number|null;
 @ApiProperty({type:String,nullable:true,enum:['LOW','MODERATE','HIGH','CRITICAL']}) riskLevel!:string|null;
 @ApiProperty({type:[RiskFactorView]}) factors!:RiskFactorView[];
 @ApiProperty({type:[String]}) recommendations!:string[];
 @ApiProperty({type:RiskQualityView}) dataQuality!:RiskQualityView;
 @ApiProperty({type:Object,additionalProperties:true}) inputReferences!:Record<string,unknown>;
 @ApiProperty() configVersion!:string;
 @ApiProperty() source!:string;
 @ApiProperty({format:'date-time'}) calculatedAt!:string;
}
export class RiskPage {
 @ApiProperty({type:[RiskView]}) items!:RiskView[];
 @ApiProperty({type:String,nullable:true}) nextCursor!:string|null;
}
export class DashboardView {
 @ApiProperty({type:LocationCurrent}) position!:LocationCurrent;
 @ApiProperty({type:WeatherView}) weather!:WeatherView;
 @ApiProperty({type:HealthView,nullable:true}) health!:HealthView|null;
 @ApiProperty() healthFreshness!:string;
 @ApiProperty({type:ActivityView,nullable:true}) activity!:ActivityView|null;
 @ApiProperty({type:RiskView}) risk!:RiskView;
 @ApiProperty({type:[String]}) unavailable!:string[];
 @ApiProperty() sosAvailable!:boolean;
 @ApiProperty({format:'date-time'}) asOf!:string;
}
