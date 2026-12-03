import {ApiProperty, ApiPropertyOptional, PartialType} from '@nestjs/swagger';
import {IsDateString,IsEnum,IsInt,IsString,Matches,Max,MaxLength,Min,ValidateIf} from 'class-validator';
import {Recurrence,TaskCategory} from '../generated/prisma/enums';
export const supplied=(_:unknown,value:unknown)=>value!==undefined;
export class TaskDto {
  @ApiProperty() @IsString() @Matches(/\S/) @MaxLength(120) title!:string;
  @ApiPropertyOptional() @ValidateIf(supplied) @IsString() @MaxLength(1000) description?:string;
  @ApiProperty({enum:TaskCategory}) @IsEnum(TaskCategory) category!:TaskCategory;
  @ApiProperty({minimum:1,maximum:3}) @IsInt() @Min(1) @Max(3) priority!:number;
  @ApiProperty({format:'date-time'}) @IsDateString({strict:true}) @Matches(/(?:Z|[+-]\d\d:\d\d)$/) dueAt!:string;
  @ApiProperty({enum:Recurrence}) @IsEnum(Recurrence) recurrence!:Recurrence;
}
export class TaskPatch extends PartialType(TaskDto,{skipNullProperties:false}) {}
export class OccurrenceView {
 @ApiProperty() id!:string;
 @ApiProperty({format:'date-time'}) scheduledAt!:string;
 @ApiProperty({type:String,nullable:true,format:'date-time'}) completedAt!:string|null;
 @ApiProperty({type:String,nullable:true,format:'date-time'}) reminderSentAt!:string|null;
}
export class TaskView {
 @ApiProperty() id!:string;
 @ApiProperty() title!:string;
 @ApiProperty({type:String,nullable:true}) description!:string|null;
 @ApiProperty({enum:TaskCategory}) category!:TaskCategory;
 @ApiProperty() priority!:number;
 @ApiProperty({type:String,nullable:true,format:'date-time'}) dueAt!:string|null;
 @ApiProperty({enum:Recurrence}) recurrence!:Recurrence;
 @ApiProperty() timezone!:string;
 @ApiProperty() status!:string;
 @ApiProperty({type:OccurrenceView,nullable:true}) occurrence!:OccurrenceView|null;
 @ApiProperty() overdue!:boolean;
}
export class TaskPage {
 @ApiProperty({type:[TaskView]}) items!:TaskView[];
 @ApiProperty({type:String,nullable:true}) nextCursor!:string|null;
}
export class OccurrencePage {
 @ApiProperty({type:[OccurrenceView]}) items!:OccurrenceView[];
 @ApiProperty({type:String,nullable:true}) nextCursor!:string|null;
}
