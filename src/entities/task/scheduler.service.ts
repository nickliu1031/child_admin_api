import { Injectable, OnModuleInit } from '@nestjs/common';
import { TaskService } from './task.service';
import * as schedule from 'node-schedule';

@Injectable()
export class SchedulerService implements OnModuleInit {
  constructor(
    private readonly TaskService: TaskService
  ) {}

  async onModuleInit() {
    // 啟動時執行一次
    // try {
    //   await this.TaskService.search();
    //   await this.TaskService.notifyAdminTaskExecuted();
    // } catch (error) {
    //   console.error('Error executing task:', error);
    // }

    // 每(日/週)排程運行
    this.scheduleTasks();
  }

  private scheduleTasks() {
    // 每天晚上10點執行
    schedule.scheduleJob('0 22 * * *', async () => {
      try {
        await this.TaskService.search();
        await this.TaskService.notifyAdminTaskExecuted();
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

