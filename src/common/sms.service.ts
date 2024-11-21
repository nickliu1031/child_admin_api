import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { CommonService } from './common.service';
import * as Twilio from 'twilio';

@Injectable()
export class SmsService {
  private twilioClient: Twilio.Twilio;
  private phonenumber: string;

  constructor(private readonly commonService: CommonService) {
    const { accountSid, authToken } = this.commonService.getSmsConfig();
    this.twilioClient = Twilio(accountSid, authToken);
    
  }

  /**
   * 發送手機簡訊
   * @param to 接收者的手機號碼
   * @param message 要發送的簡訊內容
   */
  async sendSms(to: string, message: string): Promise<void> {
    try {
      const from = this.commonService.getSmsConfig().phoneNumber;
      const response = await this.twilioClient.messages.create({
        to,
        from,
        body: message,
      });

      console.log('SMS 已成功發送:', response.sid);
    } catch (error) {
      console.error('SMS 發送失敗:', error);
      throw new InternalServerErrorException('無法發送簡訊，請稍後再試。');
    }
  }
}
