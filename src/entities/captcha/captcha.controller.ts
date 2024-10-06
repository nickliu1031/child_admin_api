import { Controller, Get, Post, Body } from '@nestjs/common';
import { CaptchaService } from './captcha.service';

@Controller('captcha')
export class CaptchaController {
  private currentCaptcha: string; // 用於儲存當前驗證碼的值，應用生產環境應考慮用 session 或 redis

  constructor(private readonly captchaService: CaptchaService) {}

  // 生成驗證碼
  @Get()
  getCaptcha() {
    const captcha = this.captchaService.generateCaptcha();
    this.currentCaptcha = captcha.text; // 儲存生成的驗證碼文字
    return {
      imageUrl: captcha.imageUrl, // 圖片的 URL
      token: this.currentCaptcha, // 當前驗證碼，用於前端的驗證過程
    };
  }

  // 驗證驗證碼
  @Post('validate')
  validateCaptcha(@Body() body: { input: string; token: string }) {
    const isValid = this.captchaService.validateCaptcha(
      body.input,
      this.currentCaptcha,
    );
    if (isValid) {
      return { valid: true, message: '驗證碼正確' };
    } else {
      return { valid: false, message: '驗證碼錯誤' };
    }
  }
}
