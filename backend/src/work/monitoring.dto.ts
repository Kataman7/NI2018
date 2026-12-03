import {ApiProperty} from '@nestjs/swagger';
import {ReadinessView} from './departure.dto';
import {TaskView} from './tasks.dto';
import {RobotView,SupplyView} from './supplies.dto';
export class ExplorerSummary {
 @ApiProperty() id!:string;
 @ApiProperty() firstName!:string;
 @ApiProperty() lastName!:string;
 @ApiProperty({type:String,nullable:true}) expeditionName!:string|null;
 @ApiProperty({type:String,nullable:true,format:'date-time'}) lastReportAt!:string|null;
 @ApiProperty() missingReport!:boolean;
}
export class ExplorerPage {
 @ApiProperty({type:[ExplorerSummary]}) items!:ExplorerSummary[];
 @ApiProperty({type:String,nullable:true}) nextCursor!:string|null;
}
export class WorkOverview {
 @ApiProperty({type:TaskView,nullable:true}) nextTask!:TaskView|null;
 @ApiProperty({type:ReadinessView,nullable:true}) readiness!:ReadinessView|null;
 @ApiProperty({type:[SupplyView]}) supplies!:SupplyView[];
 @ApiProperty({type:[RobotView]}) robots!:RobotView[];
 @ApiProperty() activeIncidents!:number;
}
