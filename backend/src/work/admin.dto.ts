import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../generated/prisma/enums';
class ProfileId {
 @ApiProperty() id!:string;
}
export class AdminAccount {
 @ApiProperty() id!:string;
 @ApiProperty() email!:string;
 @ApiProperty() firstName!:string;
 @ApiProperty() lastName!:string;
 @ApiProperty({enum:UserRole}) role!:UserRole;
 @ApiProperty() isActive!:boolean;
 @ApiProperty({type:ProfileId,nullable:true}) profile!:ProfileId|null;
}
export class AdminAccounts {
 @ApiProperty({type:[AdminAccount]}) items!:AdminAccount[];
 @ApiProperty({type:String,nullable:true}) nextCursor!:string|null;
}
export class AdminAssignment {
 @ApiProperty() id!:string;
 @ApiProperty() operatorId!:string;
 @ApiProperty() explorerId!:string;
 @ApiProperty({format:'date-time'}) createdAt!:string;
 @ApiProperty({type:String,nullable:true,format:'date-time'}) revokedAt!:string|null;
}
export class AdminAssignments {
 @ApiProperty({type:[AdminAssignment]}) items!:AdminAssignment[];
 @ApiProperty({type:String,nullable:true}) nextCursor!:string|null;
}
export class AuditRow {
 @ApiProperty() id!:string;
 @ApiProperty({type:String,nullable:true}) userId!:string|null;
 @ApiProperty() action!:string;
 @ApiProperty() entityType!:string;
 @ApiProperty({type:String,nullable:true}) entityId!:string|null;
 @ApiProperty({format:'date-time'}) createdAt!:string;
}
export class AuditPage {
 @ApiProperty({type:[AuditRow]}) items!:AuditRow[];
 @ApiProperty({type:String,nullable:true}) nextCursor!:string|null;
}
