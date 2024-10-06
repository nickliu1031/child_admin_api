import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthWebService } from './health-web.service';
import { HealthWebController } from './health-web.controller';
import { HealthWeb } from './health-web.entity';

@Module({
  imports: [TypeOrmModule.forFeature([HealthWeb])],
  controllers: [HealthWebController],
  providers: [HealthWebService],
})
export class HealthWebModule {}
