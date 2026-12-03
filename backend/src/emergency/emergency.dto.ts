import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsUUID, Matches, MaxLength, ValidateIf } from 'class-validator';

export class SosDto {
  @ApiProperty({ format: 'uuid' }) @IsUUID() key!: string;
  @ApiPropertyOptional({ maxLength: 500 })
  @ValidateIf((_, value: unknown) => value !== undefined)
  @IsString() @MaxLength(500) message?: string;
}
export class ReasonDto {
  @ApiProperty({ maxLength: 500 }) @IsString() @Matches(/\S/) @MaxLength(500) reason!: string;
}
export class TransitionView {
  @ApiProperty({ type: String, nullable: true }) fromStatus!: string | null;
  @ApiProperty() toStatus!: string;
  @ApiProperty({ type: String, nullable: true }) reason!: string | null;
  @ApiProperty({ format: 'date-time' }) createdAt!: string;
}
export class IncidentView {
  @ApiProperty() id!: string;
  @ApiProperty() explorerId!: string;
  @ApiProperty() status!: string;
  @ApiProperty({ type: String, nullable: true }) message!: string | null;
  @ApiProperty({ format: 'date-time' }) triggeredAt!: string;
  @ApiProperty({ type: [TransitionView] }) transitions!: TransitionView[];
  @ApiProperty({ type: Object, additionalProperties: true }) context!: object;
}
export class IncidentPage {
  @ApiProperty({type:[IncidentView]}) items!:IncidentView[];
  @ApiProperty({type:String,nullable:true}) nextCursor!:string|null;
}
