
import { Injectable } from '@nestjs/common';
import * as svgCaptcha from 'svg-captcha';

@Injectable()
export class CaptchaService {
  // 生成驗證碼
  generateCaptcha() {
    const captcha = svgCaptcha.create({
      size: 4, // 驗證碼字元數
      noise: 2, // 干擾線條
      color: true, // 是否使用顏色
      background: '#8ad8f2', // 背景色
    });

    // 驗證碼圖片和文字
    return {
      imageUrl: `data:image/svg+xml;base64,${Buffer.from(captcha.data).toString('base64')}`,
      text: captcha.text,
    };
  }

  // 驗證驗證碼
  validateCaptcha(input: string, actual: string): boolean {
    return input === actual;
  }
}
