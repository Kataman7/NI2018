import { Module } from '@nestjs/common';
import { AuthModule } from '../auth.module';
import { ScopeService } from './scope.service';
import { LocationController } from './location.controller';
@Module({imports:[AuthModule],providers:[ScopeService],controllers:[LocationController],exports:[ScopeService]})
export class FieldModule {}
