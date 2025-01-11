import { Module } from '@nestjs/common';
import { CommonService } from './common.service';
import { SmsService } from './sms.service';

@Module({
  providers: [
    CommonService, 
    SmsService,
  ],
  exports: [
    CommonService, 
    SmsService,
  ]
})
export class CommonModule {}