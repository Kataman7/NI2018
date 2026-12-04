import {MissionsController} from './missions.controller';
import {MonitoringController} from './monitoring.controller';
import {MonitoringService} from './monitoring.service';
import {SuppliesController} from './supplies.controller';
import {SuppliesService} from './supplies.service';
import {DepartureController} from './departure.controller';
import {DepartureService} from './departure.service';
import {Module} from '@nestjs/common';
import {AuthModule} from '../auth.module';
import {FieldModule} from '../field/field.module';
import {TasksController} from './tasks.controller';
import {TasksService} from './tasks.service';
@Module({imports:[AuthModule,FieldModule],controllers:[TasksController,DepartureController,SuppliesController,MonitoringController,MissionsController],providers:[TasksService,DepartureService,SuppliesService,MonitoringService],exports:[TasksService,DepartureService,SuppliesService]})
export class WorkModule {}
