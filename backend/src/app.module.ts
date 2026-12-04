import { WorkModule } from './work/work.module';
import { EmergencyModule } from './emergency/emergency.module';
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PersistenceModule } from './persistence.module';
import { IdentityModule } from './identity.module';
import { NotificationsModule } from './notifications.module';
import { HealthController } from './controllers';
import { FieldModule } from './field/field.module';
import { TelemetryModule } from './telemetry/telemetry.module';
@Module({
  imports: [PersistenceModule, IdentityModule, NotificationsModule, FieldModule, EmergencyModule, WorkModule, TelemetryModule, ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }])],
  controllers: [HealthController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
