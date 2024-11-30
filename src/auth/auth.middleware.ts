import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class SessionMiddleware implements NestMiddleware {
  use(req: any, res: any, next: () => void) {
    // 檢查是否有 session，並確保 session 中有 user 資訊
    if (!req.session || !req.session.user) {
      throw new UnauthorizedException('Session is invalid or expired');
    }
    next(); // 如果檢查通過，繼續執行後續邏輯
  }
}
