import {Module} from '@nestjs/common';
import {AuthModule} from '../auth.module';
import {NotificationsModule} from '../notifications.module';
import {EmergencyController} from './emergency.controller';
import {EmergencyService} from './emergency.service';

@Module({imports:[AuthModule,NotificationsModule],controllers:[EmergencyController],providers:[EmergencyService]})
export class EmergencyModule {}
