import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, Matches, MaxLength } from 'class-validator';
import { DestinationView, LocationView } from '../field/field.dto';
import { TaskView } from './tasks.dto';

export class MissionDto {
  @ApiProperty() @IsString() @Matches(/\S/) @MaxLength(120) name!: string;
  @ApiProperty({ format: 'uuid' }) @IsUUID() destinationId!: string;
}
export class MissionTaskDto {
  @ApiProperty() @IsString() @Matches(/\S/) @MaxLength(120) title!: string;
}
export class MissionSummary {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ type: DestinationView }) destination!: DestinationView;
  @ApiProperty({ format: 'date-time' }) startedAt!: string;
  @ApiProperty({ type: String, nullable: true, format: 'date-time' }) endedAt!: string | null;
}
export class HydrationView {
  @ApiProperty() pending!: boolean;
  @ApiProperty() stepsTowardReminder!: number;
  @ApiProperty({ type: String, nullable: true, format: 'date-time' }) lastDrankAt!: string | null;
  @ApiProperty({ type: String, nullable: true }) source!: string | null;
}
export class MissionView extends MissionSummary {
  @ApiProperty({ type: [LocationView] }) path!: LocationView[];
  @ApiProperty() pathTruncated!: boolean;
  @ApiProperty({ type: [TaskView] }) tasks!: TaskView[];
  @ApiProperty({ type: HydrationView }) hydration!: HydrationView;
}
export class ActiveMissionView {
  @ApiProperty({ type: MissionView, nullable: true }) mission!: MissionView | null;
}
