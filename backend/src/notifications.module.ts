import { Module } from '@nestjs/common';
import { AuthModule } from './auth.module';
import { NotificationsGateway } from './notifications.gateway';
import { NotificationsController } from './controllers';
import { NotificationsService } from './notifications.service';
@Module({ imports: [AuthModule], controllers: [NotificationsController], providers: [NotificationsGateway, NotificationsService], exports: [NotificationsGateway, NotificationsService] })
export class NotificationsModule {}
