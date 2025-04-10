import { Controller, Post, Body, Session, UnauthorizedException, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AccountService } from '../entities/account/account.service';
import { PasswordHistoryService } from '../entities/passwordHistory/passwordHistory.service';
import * as bcrypt from 'bcrypt';
import { Request } from 'express';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private readonly accountService: AccountService,
    private readonly passwordHistoryService: PasswordHistoryService,
  ) { }

  @Post('login')
  async login(@Body() body: { username: string; password: string; ip: string },
    @Session() session: Record<string, any>,
    @Req() req: Request,
  ) {
    const { username, password, ip } = body;
    const user = await this.authService.validateUser(username);

    if (!user) {
      throw new UnauthorizedException('帳號不存在，請重新輸入。');
    }

    // 比對密碼：檢查使用者輸入的密碼與資料庫中的密碼雜湊值是否匹配
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    let failedlogin: any;
    let errorMessage: string;

    // 如果密碼雜湊比對失敗，檢查是否為舊的明文密碼
    if (!isPasswordValid) {
      // 比對舊的明文密碼（用戶尚未轉換為雜湊密碼）
      if (password === user.password_hash) {

        // 將明文密碼轉為雜湊密碼，並更新密碼變更紀錄
        const AccountUpdated = await this.accountService.updatePassword(username, password);
        await this.passwordHistoryService.updatePasswordHistory(AccountUpdated);

        // 更新後清除失敗登入次數
        failedlogin = 0;
        await this.accountService.updateFailedLoginAttempts(username, failedlogin);

      } else {
        // 密碼錯誤，處理失敗登入次數
        failedlogin = user.failedloginattempts + 1;  // 取出失敗登入次數並加 1

        if (failedlogin <= 4) {
          errorMessage = `密碼錯誤 ${failedlogin} 次，請確認後再試。<br>※連續錯誤 5 次將導致帳號鎖定15分鐘。`;
        } else {
          // 格式化時間為 HH:MM
          const lockoutTime = new Date();
          const hours = lockoutTime.getHours().toString().padStart(2, '0');
          const minutes = lockoutTime.getMinutes().toString().padStart(2, '0');
          const formattedTime = `${hours}:${minutes}`;
          lockoutTime.setMinutes(lockoutTime.getMinutes() + 15);

          // 更新帳號狀態
          await this.accountService.updateAccountStatus(username, 'L', lockoutTime);

          errorMessage = `因密碼輸入錯誤已達 ${failedlogin} 次，帳號已暫時鎖定，<br>請於 ${formattedTime} 之後再嘗試登入。`;
        }

        // 更新失敗登入次數
        await this.accountService.updateFailedLoginAttempts(username, failedlogin);

        throw new UnauthorizedException(errorMessage);
      }
    }

    session.user = {
      username: user.useraccount,
    };

    // 取得 IP、SessionID、有效期
    const userIp = ip;
    const sessionId = session.id;
    const sessionExpire = new Date(Date.now() + req.session.cookie.maxAge);
    const loginTime = new Date();

    // 整理登入資訊物件
    const loginLogInfo = {
      username: user.useraccount,
      accountId: user.account_id,
      ip: userIp,
      sessionId: sessionId,
      sessionExpire: sessionExpire,
      loginTime: loginTime
    };

    // 紀錄登入資訊
    console.log('使用者登入紀錄：', loginLogInfo);

    // 儲存使用者登入紀錄
    await this.accountService.updateLoginLogs(loginLogInfo);

    // 清除失敗登入次數
    await this.accountService.updateAccountStatus(username, 'Y', null);
    await this.accountService.updateFailedLoginAttempts(username, 0);

    return this.authService.login(user);
  }

  @Post('logout')
  async logout(@Session() session: Record<string, any>) {
    // 檢查是否存在有效的 Session
    if (session.user) {
      session.destroy((err) => {
        if (err) {
          throw new Error('Failed to destroy session');
        }
      });
    }
    return { message: 'Logout successful' };
  }
}
