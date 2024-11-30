import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { CommonService } from './common.service';
import axios, { AxiosRequestConfig } from 'axios';
import * as https from 'https';
import { PhoneVerificationCodeLog } from 'src/entities/Phoneverificationcodelog/phoneverification-code-log.entity';

@Injectable()
export class SmsService {
  private readonly phonenumber: string;
  private readonly account: string;
  private readonly password: string;
  private readonly smsApiUrl: string;

  constructor(private readonly commonService: CommonService) {
    const smsConfig = this.commonService.getSmsConfig();
    this.account = smsConfig.account;
    this.password = smsConfig.password;
    this.smsApiUrl = smsConfig.apiUrl;
  }

  /**
   * 將文字編碼為 UTF-16BE 格式的 HEX 字串
   * @param text 傳入的字串
   * @returns 編碼後的 HEX 字串
   */
  private encodeToUTF16BE(text: string): string {
    const buffer = Buffer.from(text, 'utf16le');
    return buffer.swap16().toString('hex').toUpperCase();
  }

  /**
   * 發送手機簡訊
   * @param to 接收者的手機號碼
   * @param message 要發送的簡訊內容
   */
  async sendSms(to: string, message: string): Promise<{
    success: boolean;
    message: string;
    object: PhoneVerificationCodeLog[];
  }
  > {
    try {
      const encodedMessage = this.encodeToUTF16BE(message);

      // 配置 HTTPS Agent
      const httpsAgent = new https.Agent({
        rejectUnauthorized: true,
        secureProtocol: 'TLSv1_2_method',
      });

      // 配置請求參數
      const requestConfig: AxiosRequestConfig = {
        method: 'POST',
        url: this.smsApiUrl,
        params: {
          account: this.account,
          password: this.password,
          from_addr_type: '0',
          from_addr: '',
          to_addr_type: '0',
          to_addr: to,
          msg_expire_time: '0',
          msg_type: '0',
          msg_dcs: '8',
          msg_udhi: '0',
          msg: encodedMessage,
        },
        httpsAgent,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      };


      // 發送請求
      const response = await axios(requestConfig);
      
      return {
        success: true,
        message: '',
        object: [response.data]
      }

    } catch (error) {
      return {
        success: false,
        message: 'SMS 發送失敗:' + error.message,
        object: [],
      };
    }
  }
}
