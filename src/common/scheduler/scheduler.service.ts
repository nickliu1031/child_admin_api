import { Injectable } from '@nestjs/common';
import * as schedule from 'node-schedule';

@Injectable()
export class SchedulerService {
  constructor() {}

  // 排程：每天午夜執行
  scheduleDailyTask() {
    schedule.scheduleJob('* * * * *', () => {
      console.log('每天午夜執行資料檢查');
      // 在此處調用資料檢查邏輯
    });
  }
}
