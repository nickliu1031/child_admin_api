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

  @Post('submit')
  async onSubmit(
    @Body() applyJoinContactData: Partial<ApplyJoinContact>,
  ): Promise<{ ContacCaseNO: string; CaseVerifyCode: string }> {
    try {
      // 執行資料驗證
      if (
        !applyJoinContactData.ContactName ||
        !applyJoinContactData.ContacteMail
      ) {
        throw new BadRequestException('必填欄位缺失');
      }
      // 檢查是否唯一約束
      const existingContact =
        await this.verificationService.findApplyJoinContact(
          applyJoinContactData.ContacteMail,
          applyJoinContactData.KidsBD,
          applyJoinContactData.Parity,
        );
      if (existingContact) {
        throw new BadRequestException(
          '相同聯絡人信箱、幼兒生日、胎次已存在，請確認之前是否已使用過家長選擇工具。',
        );
      }
      // 呼叫服務儲存資料
      return this.verificationService.saveApplyJoinContact(
        applyJoinContactData,
      );
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      } else {
        throw new BadRequestException('提交資料失敗，請檢查輸入');
      }
    }
  }

  @Post('send-finish-email')
  async sendFinishEmail(
    @Body()
    body: {
      email: string;
      ContacCaseNO: string;
      CaseVerifyCode: string;
    },
  ) {
    const { email, ContacCaseNO, CaseVerifyCode } = body;

    if (!email || !ContacCaseNO || !CaseVerifyCode) {
      throw new BadRequestException('缺少必要的參數');
    }

    try {
      await this.verificationService.sendFinishEmail(
        email,
        ContacCaseNO,
        CaseVerifyCode,
      );
      return { success: true, message: '完成信件已成功發送' };
    } catch {
      throw new BadRequestException('發送完成信件失敗');
    }
  }
}
