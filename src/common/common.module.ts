import { Module } from '@nestjs/common';
import { CommonService } from './common.service';
import { SmsService } from './sms.service';

@Module({
  providers: [CommonService, SmsService], // 註冊 CommonService 和 SmsService
  exports: [CommonService, SmsService],  // 導出以供其他模組使用
})
export class CommonModule {}