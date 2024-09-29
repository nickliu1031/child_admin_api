
import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { VerificationService } from './verification.service';
import { ApplyJoinContact } from '../../entities/applyjoincontact/apply-join-contact.entity';

@Controller('verification')
export class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  @Post('send-verification-code')
  async sendVerificationCode(@Body('email') email: string): Promise<void> {
    await this.verificationService.sendVerificationCode(email);
  }

//   @Post('submit')
//   async onSubmit(
//     @Body('email') email: string,
//     @Body('verificationCode') verificationCode: string,
//     @Body() applyJoinContactData: Partial<ApplyJoinContact>,
//   ): Promise<void> {
//     // 驗證信件驗證碼是否有效
//     await this.verificationService.validateVerificationCode(email, verificationCode);

//     // 儲存資料到 ApplyJoinContact
//     await this.verificationService.saveApplyJoinContact(applyJoinContactData);
//   }

    @Post('submit')
    async onSubmit(
    @Body() applyJoinContactData: Partial<ApplyJoinContact>,
    ): Promise<{ ContacCaseNO: string; CaseVerifyCode: string }> {
    try {
        // 執行資料驗證
        if (!applyJoinContactData.ContactName || !applyJoinContactData.ContacteMail) {
        throw new BadRequestException('必填欄位缺失');
        }
        
        // 呼叫服務儲存資料
        return this.verificationService.saveApplyJoinContact(applyJoinContactData);
    } catch (error) {
        console.error('提交資料時發生錯誤:', error);
        throw new BadRequestException('提交資料失敗，請檢查輸入');
    }
    }
}
