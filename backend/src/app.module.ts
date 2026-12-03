import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PersistenceModule } from './persistence.module';
import { IdentityModule } from './identity.module';
import { NotificationsModule } from './notifications.module';
import { HealthController } from './controllers';
@Module({
  imports: [PersistenceModule, IdentityModule, NotificationsModule, ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }])],
  controllers: [HealthController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
