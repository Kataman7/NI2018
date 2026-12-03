import { Module } from '@nestjs/common';
import { AuthModule } from '../auth.module';
import { ScopeService } from './scope.service';
import { LocationController } from './location.controller';
import { WeatherController } from './weather.controller';
import { WeatherProvider, WeatherService } from './weather.service';
import { ObservationsController } from './observations.controller';
@Module({imports:[AuthModule],providers:[ScopeService,WeatherProvider,WeatherService],controllers:[LocationController,WeatherController,ObservationsController],exports:[ScopeService]})
export class FieldModule {}
