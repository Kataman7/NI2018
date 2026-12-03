import {DepartureController} from './departure.controller';
import {DepartureService} from './departure.service';
import {Module} from '@nestjs/common';
import {AuthModule} from '../auth.module';
import {FieldModule} from '../field/field.module';
import {TasksController} from './tasks.controller';
import {TasksService} from './tasks.service';
@Module({imports:[AuthModule,FieldModule],controllers:[TasksController,DepartureController],providers:[TasksService,DepartureService],exports:[TasksService,DepartureService]})
export class WorkModule {}
