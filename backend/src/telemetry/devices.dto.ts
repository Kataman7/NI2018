import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsBoolean, IsEnum, IsIn, IsInt, IsString, IsUUID, Matches, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import { Type } from 'class-transformer';
import { ScopeQuery } from '../field/field.dto';
import { TelemetryKind } from '../generated/prisma/enums';
import { deviceIdPattern } from './contract';
import { alertLevels, connectivityLevels, signalLevels } from './policy';

export class DeviceQuery extends ScopeQuery {
  @ApiPropertyOptional({default:25,minimum:1,maximum:50}) @Type(() => Number) @IsInt() @Min(1) @Max(50) limit = 25;
  @ApiPropertyOptional() @ValidateIf((_, value: unknown) => value !== undefined) @Matches(deviceIdPattern) cursor?: string;
}
export class DeviceDto {
  @ApiProperty() @Matches(deviceIdPattern) id!: string;
  @ApiProperty({ format: 'uuid' }) @IsUUID() explorerId!: string;
  @ApiProperty() @IsString() @Matches(/\S/) @MaxLength(120) name!: string;
  @ApiProperty({ enum: ['EXTERNAL', 'SIMULATED'] }) @IsIn(['EXTERNAL', 'SIMULATED']) source!: 'EXTERNAL' | 'SIMULATED';
  @ApiProperty({ enum: TelemetryKind, isArray: true })
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(5) @ArrayUnique() @IsEnum(TelemetryKind, { each: true }) capabilities!: TelemetryKind[];
  @ApiPropertyOptional({ format: 'uuid' }) @ValidateIf((_, value: unknown) => value !== undefined) @IsUUID() equipmentId?: string;
  @ApiPropertyOptional({ format: 'uuid' }) @ValidateIf((_, value: unknown) => value !== undefined) @IsUUID() robotId?: string;
}
export class DeviceEnabledDto {
  @ApiProperty() @IsBoolean() enabled!: boolean;
}
export class SignalView {
  @ApiProperty() signal!: string;
  @ApiProperty() label!: string;
  @ApiProperty({ enum: [...signalLevels] }) severity!: string;
  @ApiProperty({ enum: [...signalLevels] }) lastObservedSeverity!: string;
}
export class DeviceAlertView {
  @ApiProperty() signal!: string;
  @ApiProperty() label!: string;
  @ApiProperty({ enum: [...alertLevels] }) severity!: string;
  @ApiProperty({ format: 'date-time' }) openedAt!: string;
}
export class ReadingView {
  @ApiProperty({ enum: TelemetryKind }) kind!: TelemetryKind;
  @ApiProperty({ type: Object, additionalProperties: true }) data!: object;
  @ApiProperty({ format: 'date-time' }) observedAt!: string;
  @ApiProperty({ enum: ['FRESH', 'STALE'] }) freshness!: string;
  @ApiProperty({ type: [SignalView] }) signals!: SignalView[];
}
export class DeviceView {
  @ApiProperty() id!: string;
  @ApiProperty() explorerId!: string;
  @ApiProperty() name!: string;
  @ApiProperty() source!: string;
  @ApiProperty({ enum: TelemetryKind, isArray: true }) capabilities!: TelemetryKind[];
  @ApiProperty() enabled!: boolean;
  @ApiProperty({ type: String, nullable: true }) equipmentId!: string | null;
  @ApiProperty({ type: String, nullable: true }) robotId!: string | null;
  @ApiProperty({ type: String, nullable: true, format: 'date-time' }) lastSeenAt!: string | null;
  @ApiProperty({ enum: [...connectivityLevels] }) connectivity!: string;
  @ApiProperty({ type: [ReadingView] }) readings!: ReadingView[];
  @ApiProperty({ type: [DeviceAlertView] }) alerts!: DeviceAlertView[];
}
export class DevicePage {
  @ApiProperty({ type: [DeviceView] }) items!: DeviceView[];
  @ApiProperty({ type: String, nullable: true }) nextCursor!: string | null;
}
