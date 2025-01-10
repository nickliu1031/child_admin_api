import { Module } from '@nestjs/common';
import { SchedulerService } from './scheduler.service';

@Module({
  providers: [SchedulerService],
  exports: [SchedulerService], // 讓其他模組可以使用
})
export class SchedulerModule {}
