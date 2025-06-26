import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { TaskService } from './task.service';
import { Cron } from '@nestjs/schedule';
import * as os from 'os';

@Injectable()
export class SchedulerService implements OnModuleInit {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(
    private readonly TaskService: TaskService
  ) { }

  async onModuleInit() {
    // 系統啟動時立即執行一次任務
    // try {
    //   const hostname = os.hostname();
    //   await this.TaskService.search();
    //   await this.TaskService.notifyAdminTaskExecuted(hostname);
    // } catch (error) {
    //   this.logger.error('Error executing task on startup', error);
    // }
  }

  // 每天早上 7 點執行排程任務（等同原本 scheduleJob('0 7 * * *')）
  @Cron('0 22 * * *', {
    name: 'daily-task', // 可選，方便除錯或停用
  })
  async handleDailyTask() {
    try {
      const hostname = os.hostname();
      await this.TaskService.search();
      await this.TaskService.notifyAdminTaskExecuted(hostname);
      
      this.logger.log(`排程任務已執行，主機：${hostname}`);
    } catch (error) {
      this.logger.error('Error executing scheduled task', error);
    }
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

