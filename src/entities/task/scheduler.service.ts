import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { TaskService } from './task.service';
import { CommonService } from '../../common/common.service';
import { Cron, SchedulerRegistry } from '@nestjs/schedule';
import { CronJob } from 'cron';
import { } from '@nestjs/schedule';
import * as os from 'os';

@Injectable()
export class SchedulerService implements OnModuleInit {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(
    private readonly TaskService: TaskService,
    private readonly commonService: CommonService,
    private schedulerRegistry: SchedulerRegistry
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

    //個案資料轉入
    const olddbtonewdb = this.commonService.get('olddbtonewdb');
    if (olddbtonewdb.start) {
      (async () => { // 不阻塞主執行緒
        try {
          // await this.TaskService.FormsHeadTransformOneByOne();
          // await this.TaskService.ChildsTransformOneByOne();
          await this.TaskService.ReferralTransforOneByOne();
          await this.TaskService.Module_FileTransforOneByOne();
          await this.TaskService.ModuleImageTransforOneByOne();
          await this.TaskService.HomeCareTransforOneByOne();
          await this.TaskService.ChildCareRecordsTransforOneByOne();
          await this.TaskService.QuestionMatchTranforOneByOne();
        } catch (error) {
          console.error('查詢失敗', error);
        }
      })();
    }
    //#region 建立排程
    const elearning = this.commonService.get('elearning');
    console.log(elearning.syncTime)
    const elearningSync = new CronJob(elearning.syncTime, () => {
      this.eleaningTask()
    });
    this.schedulerRegistry.addCronJob('eleaningTask', elearningSync);
    elearningSync.start();

    const sftp = this.commonService.get('sftp');
    console.log(sftp.syncTime)
    const sftpSync = new CronJob(sftp.syncTime, () => {
      this.FetchSftpFiles()
    });
    this.schedulerRegistry.addCronJob('FetchSftpFiles', sftpSync);
    sftpSync.start();
    //#endregion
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

  // 教育訓練
  async eleaningTask() {
    const elearning_config = this.commonService.get('elearning');
    const config = {
      Hours: elearning_config.hour,
      getCourseList: elearning_config.getCourseList,
      getLearningRecord: elearning_config.getLearningRecord,
      getLearningScore: elearning_config.getLearningScore,
    };

    const pad = (n: number) => n.toString().padStart(2, '0');
    const format = (d: Date) =>
      `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:00:00`;

    const now = new Date();
    const start = new Date(now.getTime() - config.Hours * 60 * 60 * 1000);

    const start_str = format(start);
    const now_str = format(now);

    if (config.getCourseList) {
      await this.TaskService.syncCourseList();
    }
    if (config.getLearningRecord) {
      await this.TaskService.syncLearningRecord(start_str, now_str);
    }
    if (config.getLearningScore) {
      await this.TaskService.syncLearningScore(start_str, now_str);
    }
  }

  // sftp資料同步
  async FetchSftpFiles() {
    await this.TaskService.fetchLBWInfant();
    await this.TaskService.fetchBirthNotification();
    await this.TaskService.fetchPreventiveCare();
  }

  // async onModuleInit() {
  //   // 啟動時執行一次
  //   // try {
  //   //   await this.TaskService.search();
  //   //   await this.TaskService.notifyAdminTaskExecuted();
  //   // } catch (error) {
  //   //   console.error('Error executing task:', error);
  //   // }

  //   // 每(日/週)排程運行
  //   this.scheduleTasks();
  // }

  // private scheduleTasks() {
  //   // 每天晚上10點執行
  //   schedule.scheduleJob('0 7 * * *', async () => {
  //     try {
  //       await this.TaskService.search();
  //       await this.TaskService.notifyAdminTaskExecuted();
  //     } catch (error) {
  //       console.error('Error executing task:', error);
  //     }
  //   });
  // }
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