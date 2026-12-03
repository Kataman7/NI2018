import { Module } from '@nestjs/common';
import { AuthModule } from './auth.module';
import { NotificationsModule } from './notifications.module';
import { AuthController, ProfilesController, AdminController } from './controllers';
@Module({ imports: [AuthModule, NotificationsModule], controllers: [AuthController, ProfilesController, AdminController] })
export class IdentityModule {}
