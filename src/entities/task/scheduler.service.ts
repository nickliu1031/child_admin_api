import { Injectable, OnModuleInit } from '@nestjs/common';
// import { TaskService } from './task.service';
import { DailyTaskService } from './dailytask.service';
import { WeeklyTaskService } from './weeklytask.service';
import * as schedule from 'node-schedule';

@Injectable()
export class SchedulerService implements OnModuleInit {
  constructor(
    private readonly dailyTaskService: DailyTaskService,
    private readonly weeklyTaskService: WeeklyTaskService
  ) {}

  async onModuleInit() {
    try {
      await this.dailyTaskService.search();
      //await this.weeklyTaskService.search();
    } catch (error) {
      console.error('Error executing task:', error);
    }
    // this.scheduleTasksDaily();
    // this.scheduleTasksWeekly();
  }

  private scheduleTasksDaily() {
    // 每週天早上0點執行
    schedule.scheduleJob('0 0 * * *', async () => {
      try {
        await this.dailyTaskService.search();
      } catch (error) {
        console.error('Error executing task:', error);
      }
    });
  }

  private scheduleTasksWeekly() {
    // 每週一早上2點執行
    schedule.scheduleJob('0 2 * * 1', async () => {
      try {
        await this.weeklyTaskService.search();
      } catch (error) {
        console.error('Error executing weekly task:', error);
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

