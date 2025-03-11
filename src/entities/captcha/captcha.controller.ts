import { Controller, Get, Post, Body, Session } from '@nestjs/common';
import { CaptchaService } from './captcha.service';

@Controller('captcha')
export class CaptchaController {
  constructor(private readonly captchaService: CaptchaService) { }

  @Get()
  getCaptcha(@Session() session: Record<string, any>) {
    const captcha = this.captchaService.generateCaptcha();
    const now = Date.now();

    // 儲存到 session，並加上過期時間 (5 分鐘)
    session.captcha = {
      text: captcha.text,
      expiresAt: now + 5 * 60 * 1000 // 5 分鐘後過期
    };

    return new Promise((resolve, reject) => {
      session.save((err) => {
        if (err) reject(err);
        else resolve({
          imageUrl: captcha.imageUrl
        });
      });
    });
  }

  // @Get()
  // getCaptcha(@Session() session: Record<string, any>) {
  //   const captcha = this.captchaService.generateCaptcha();
  //   // 儲存到 session
  //   session.captcha = captcha.text;

  //   return new Promise((resolve, reject) => {
  //     session.save((err) => {
  //       if (err) reject(err);
  //       else resolve({
  //         imageUrl: captcha.imageUrl,
  //         token: captcha.text
  //       });
  //     });
  //   });
  // }

  @Post('validate')
  validateCaptcha(
    @Session() session: Record<string, any>,
    @Body() body: { input: string }
  ) {
    const sessionCaptcha = session.captcha;

    if (!sessionCaptcha) {
      return { valid: false, message: '驗證碼已過期，請重新獲取' };
    }

    const now = Date.now();
    if (sessionCaptcha.expiresAt < now) {
      // 過期則刪除
      delete session.captcha;
      return { valid: false, message: '驗證碼已過期，請重新獲取' };
    }

    // 驗證碼比對
    const isValid = this.captchaService.validateCaptcha(
      body.input,
      sessionCaptcha.text
    );

    // 驗證完就刪除
    delete session.captcha;

    if (isValid) {
      return { valid: true, message: '驗證碼正確' };
    } else {
      return { valid: false, message: '驗證碼錯誤' };
    }
  }

  // @Post('validate')
  // validateCaptcha(
  //   @Session() session: Record<string, any>,
  //   @Body() body: { input: string; token: string }
  // ) {
  //   const sessionCaptcha = session.captcha;

  //   if (!sessionCaptcha) {
  //     return { valid: false, message: '驗證碼已過期' };
  //   }

  //   // 驗證
  //   const isValid = this.captchaService.validateCaptcha(
  //     body.input,
  //     sessionCaptcha
  //   );

  //   // 使用完就刪除
  //   delete session.captcha;

  //   if (isValid) {
  //     return { valid: true, message: '驗證碼正確' };
  //   } else {
  //     return { valid: false, message: '驗證碼錯誤' };
  //   }
  // }
}
