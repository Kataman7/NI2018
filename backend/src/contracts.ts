import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, MaxLength, ValidateIf, IsBoolean, IsEnum, IsUUID } from 'class-validator';
import { UserRole } from './generated/prisma/enums';
export class LoginDto {
  @ApiProperty({ example: 'you@example.com' }) @IsEmail() @MaxLength(254) email!: string;
  @ApiProperty({ minLength: 12, maxLength: 128 }) @IsString() @MinLength(12) @MaxLength(128) password!: string;
}
export class RegisterDto extends LoginDto {
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(80) firstName!: string;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(80) lastName!: string;
}
export class UserUpdateDto {
  @ApiPropertyOptional() @ValidateIf((_object, value: unknown) => value !== undefined) @IsString() @MinLength(1) @MaxLength(80) firstName?: string;
  @ApiPropertyOptional() @ValidateIf((_object, value: unknown) => value !== undefined) @IsString() @MinLength(1) @MaxLength(80) lastName?: string;
}
export class ProfileUpdateDto {
  @ApiPropertyOptional() @ValidateIf((_object, value: unknown) => value !== undefined) @IsString() @MaxLength(120) expeditionName?: string;
  @ApiPropertyOptional() @ValidateIf((_object, value: unknown) => value !== undefined) @IsString() @MaxLength(300) emergencyContact?: string;
  @ApiPropertyOptional() @ValidateIf((_object, value: unknown) => value !== undefined) @IsString() @MaxLength(2000) medicalNotes?: string;
}
export class AdminUserUpdateDto {
  @ApiPropertyOptional() @ValidateIf((_object, value: unknown) => value !== undefined) @IsBoolean() isActive?: boolean;
}
export class AssignmentDto {
  @ApiProperty() @IsUUID() operatorId!: string;
  @ApiProperty() @IsUUID() explorerId!: string;
}
export class ProvisionDto extends RegisterDto {
  @IsEnum(UserRole) role!: UserRole;
}
export class UserView {
  @ApiProperty() id!: string;
  @ApiProperty() email!: string;
  @ApiProperty() firstName!: string;
  @ApiProperty() lastName!: string;
  @ApiProperty({ enum: UserRole }) role!: UserRole;
  @ApiProperty({ nullable: true, type: String }) explorerId!: string | null;
}
export class AuthView {
  @ApiProperty() accessToken!: string;
  @ApiProperty() expiresIn!: number;
  @ApiProperty({ type: UserView }) user!: UserView;
}
export class ProfileView {
  @ApiProperty() id!: string;
  @ApiProperty() userId!: string;
  @ApiProperty({ type: String, nullable: true }) expeditionName!: string | null;
  @ApiProperty({ type: String, nullable: true }) emergencyContact!: string | null;
  @ApiProperty({ type: String, nullable: true }) medicalNotes!: string | null;
  @ApiProperty({ format: 'date-time' }) createdAt!: string;
  @ApiProperty({ format: 'date-time' }) updatedAt!: string;
}
export class NotificationView {
  @ApiProperty() id!: string;
  @ApiProperty() userId!: string;
  @ApiProperty() title!: string;
  @ApiProperty() message!: string;
  @ApiProperty() type!: string;
  @ApiProperty({ enum: ['INFO','WARNING','DANGER','CRITICAL'] }) severity!: string;
  @ApiProperty({ type: String, nullable: true }) entityId!: string | null;
  @ApiProperty({ type: String, nullable: true, format: 'date-time' }) readAt!: string | null;
  @ApiProperty({ format: 'date-time' }) createdAt!: string;
}
export class NotificationPage {
  @ApiProperty({ type: [NotificationView] }) items!: NotificationView[];
  @ApiProperty({ type: String, nullable: true }) nextCursor!: string | null;
}
