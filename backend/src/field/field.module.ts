import { Module } from '@nestjs/common';
import { AuthModule } from '../auth.module';
import { ScopeService } from './scope.service';
import { LocationController } from './location.controller';
import { WeatherController } from './weather.controller';
import { WeatherProvider, WeatherService } from './weather.service';
import { ObservationsController } from './observations.controller';
import { NotificationsModule } from '../notifications.module';
import { RiskController } from './risk.controller';
import { RiskService } from './risk.service';
@Module({imports:[AuthModule,NotificationsModule],providers:[ScopeService,WeatherProvider,WeatherService,RiskService],controllers:[LocationController,WeatherController,ObservationsController,RiskController],exports:[ScopeService]})
export class FieldModule {}
