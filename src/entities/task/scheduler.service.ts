import { Injectable, OnModuleInit } from '@nestjs/common';
import { TaskService } from './task.service';
import * as schedule from 'node-schedule';

@Injectable()
export class SchedulerService implements OnModuleInit {
  private isJobScheduled = false;

  constructor(private readonly taskService: TaskService) { }

  async onModuleInit() {
    // 僅允許第0序執行排程任務（防止多序重複執行）
    if (process.env.NODE_APP_INSTANCE === undefined || process.env.NODE_APP_INSTANCE === '0' && !this.isJobScheduled) {
      // 系統啟動時立即執行一次任務
      console.log(`[Scheduler] 啟動序號: ${process.env.NODE_APP_INSTANCE}，開始初始化任務`);

      // 啟動立即通知與資料處理
      await this.taskService.notifyAdminTaskExecuted(process.env.NODE_APP_INSTANCE);
      await this.safeExecute(() => this.taskService.search(), '[Init]');

      // 註冊排程任務（每日晚上10點）
      this.scheduleTasks();
      this.isJobScheduled = true;
    } else {
      console.log(`[Scheduler] 非第0序（目前序號: ${process.env.NODE_APP_INSTANCE}），略過排程初始化`);
    }
  }

  private scheduleTasks() {
    // 每天台灣時間 22:00 執行排程
    schedule.scheduleJob({ hour: 22, minute: 0, tz: 'Asia/Taipei' }, async () => {
      if (process.env.NODE_APP_INSTANCE === undefined || process.env.NODE_APP_INSTANCE === '0') {
        console.log('[Scheduler] ✅ 開始執行每日排程');
        await this.safeExecute(() => this.taskService.search(), '[Scheduled]');
      } else {
        console.log('[Scheduler] ❌ 略過排程執行，非第0執行序');
      }
    });
  }

  // 包裝任務執行流程，並於執行後通知管理者
  private async safeExecute<T>(fn: () => Promise<T>, label: string): Promise<void> {
    try {
      await fn();
      if (process.env.NODE_APP_INSTANCE === undefined || process.env.NODE_APP_INSTANCE === '0') {
        await this.taskService.notifyAdminTaskExecuted(process.env.NODE_APP_INSTANCE); // 發送每日任務成功通知信
      }
    } catch (error) {
      console.error(`${label} 任務執行錯誤:`, error);
    }
  }
}



// import { Injectable, OnModuleInit } from '@nestjs/common';
// import { TaskService } from './task.service';
// import * as schedule from 'node-schedule';

// @Injectable()
// export class SchedulerService implements OnModuleInit {
//   private isJobScheduled = false;

//   constructor(private readonly taskService: TaskService) { }

//   async onModuleInit() {
//     if (!this.isJobScheduled) {
//       // 系統啟動時立即執行一次任務
//       await this.taskService.notifyAdminTaskExecuted(); // 發送每日任務成功通知信
//       await this.safeExecute(() => this.taskService.search(), '[Init]');

//       // 註冊排程任務（每日晚上10點）
//       this.scheduleTasks();
//       this.isJobScheduled = true;
//     }
//   }

//   private scheduleTasks() {
//     // 每天台灣時間 22:00 執行排程任務
//     schedule.scheduleJob({ hour: 22, minute: 0, tz: 'Asia/Taipei' }, async () => {
//       await this.safeExecute(() => this.taskService.search(), '[Scheduled]');
//     });
//   }

//   // 包裝任務執行流程，並於執行後通知管理者
//   private async safeExecute<T>(fn: () => Promise<T>, label: string): Promise<void> {
//     try {
//       await fn();
//       await this.taskService.notifyAdminTaskExecuted(); // 發送每日任務成功通知信
//     } catch (error) {
//       console.error(`${label} 任務執行錯誤:`, error);
//     }
//   }
// }


// import { Injectable, OnModuleInit } from '@nestjs/common';
// import { TaskService } from './task.service';
// import * as schedule from 'node-schedule';

// @Injectable()
// export class SchedulerService implements OnModuleInit {
//   constructor(
//     private readonly TaskService: TaskService
//   ) {}

//   async onModuleInit() {
//     // 啟動時執行一次
//     try {
//       await this.TaskService.search();
//       await this.TaskService.notifyAdminTaskExecuted();
//     } catch (error) {
//       console.error('Error executing task:', error);
//     }

//     // 每(日/週)排程運行
//     this.scheduleTasks();
//   }

//   private scheduleTasks() {
//     // 每天晚上10點執行
//     schedule.scheduleJob('0 22 * * *', async () => {
//       try {
//         await this.TaskService.search();
//         await this.TaskService.notifyAdminTaskExecuted();
//       } catch (error) {
//         console.error('Error executing task:', error);
//       }
//     });
//   }
// }

// 日期時間設定說明：
// * * * * *
// - - - - -
// | | | | |
// | | | | +---- 星期幾 (0 - 7) (0 或 7 代表星期日)
// | | | +------ 月份 (1 - 12)
// | | +-------- 日期 (1 - 31)
// | +---------- 小時 (0 - 23)
// +------------ 分鐘 (0 - 59)

