import { Injectable, OnModuleInit } from '@nestjs/common';
import { TaskService } from './task.service';
import * as schedule from 'node-schedule';

@Injectable()
export class SchedulerService implements OnModuleInit {
  constructor(private readonly taskService: TaskService) {}

  async onModuleInit() {
    console.log('SchedulerService 初始化中...');
    try {
      await this.taskService.search();
    } catch (error) {
      console.error('Error executing task:', error);
    }
    this.scheduleTasks();
  }

  private scheduleTasks() {
    schedule.scheduleJob('0 0 * * *', async () => {
      try {
        await this.taskService.search();
      } catch (error) {
        console.error('Error executing task:', error);
      }
    });
  }
}

// 日期時間設定說明：
// * * * * *
// - - - - -
// | | | | | 
// | | | | +---- 星期幾 (0 - 7) (0 或 7 代表星期日)
// | | | +------ 月份 (1 - 12)
// | | +-------- 日期 (1 - 31)
// | +---------- 小時 (0 - 23)
// +------------ 分鐘 (0 - 59)

