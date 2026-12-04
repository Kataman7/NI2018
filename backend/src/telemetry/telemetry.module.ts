import { Module } from '@nestjs/common';
import { AuthModule } from '../auth.module';
import { FieldModule } from '../field/field.module';
import { NotificationsModule } from '../notifications.module';
import { BrokerService } from './broker.service';
import { DevicesController } from './devices.controller';
import { FieldAlertsService } from './field-alerts.service';
import { TelemetryService } from './telemetry.service';

@Module({
  imports: [AuthModule, FieldModule, NotificationsModule],
  controllers: [DevicesController],
  providers: [BrokerService, TelemetryService, FieldAlertsService],
})
export class TelemetryModule {}
