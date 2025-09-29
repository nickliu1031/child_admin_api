import { Controller, Post, Body, Session, UnauthorizedException, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CaptchaService } from '../entities/captcha/captcha.service';
import { AccountService } from '../entities/account/account.service';
import { PasswordHistoryService } from '../entities/passwordHistory/passwordHistory.service';
import { CommonService } from '../common/common.service';
import * as bcrypt from 'bcrypt';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private readonly accountService: AccountService,
    private readonly passwordHistoryService: PasswordHistoryService,
    private readonly captchaService: CaptchaService,
    private readonly commonService: CommonService,
  ) { }

  @Post('login')
  async login(
    @Body() body: { username: string; password: string; ip: string; captcha: string },
    @Session() session: Record<string, any>,
  ) {
    // 🔒 檢查是否已登入
    if (session.user) {
      throw new BadRequestException('您已登入，請勿重複登入');
    }

    const { username, password, ip, captcha } = body;

    // Step 1: 驗證 captcha（從 session 中取出）
    const sessionCaptcha = session.captcha;
    if (!sessionCaptcha) {
      throw new UnauthorizedException('驗證碼已過期，請重新取得');
    }

    const now = Date.now();
    if (sessionCaptcha.expiresAt < now) {
      delete session.captcha;
      throw new UnauthorizedException('驗證碼已過期，請重新取得');
    }

    const isCaptchaValid = this.captchaService.validateCaptcha(
      captcha,
      sessionCaptcha.text
    );

    // 無論正確或錯誤都要刪除，避免重放
    delete session.captcha;

    if (!isCaptchaValid) {
      throw new UnauthorizedException('驗證碼錯誤，請重新輸入');
    }

    // Step 2: 驗證帳號是否存在
    const user = await this.authService.validateUser(username);
    if (!user) {
      throw new UnauthorizedException('帳號或密碼錯誤，請重新確認。');
    }

    // Step 3: 驗證密碼（支援舊格式自動轉換）
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    let failedlogin: any;
    let errorMessage: string;

    if (!isPasswordValid) {
      if (password === user.password_hash) {
        const AccountUpdated = await this.accountService.updatePassword(username, password);
        await this.passwordHistoryService.updatePasswordHistory(AccountUpdated);
        failedlogin = 0;
        await this.accountService.updateFailedLoginAttempts(username, failedlogin);
      } else {
        failedlogin = user.failedloginattempts + 1;

        if (failedlogin <= 4) {
          errorMessage = `帳號或密碼錯誤 ${failedlogin} 次，請確認後再試。<br>※連續錯誤 5 次將導致帳號鎖定15分鐘`;
        } else {
          const lockoutTime = new Date();
          const formattedTime = lockoutTime.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' });
          lockoutTime.setMinutes(lockoutTime.getMinutes() + 15);
          await this.accountService.updateAccountStatus(username, 'L', lockoutTime);
          errorMessage = `因帳號或密碼錯誤輸入已達 ${failedlogin} 次，帳號已暫時鎖定，<br>請於 ${formattedTime} 之後再嘗試登入`;
        }

        await this.accountService.updateFailedLoginAttempts(username, failedlogin);
        throw new UnauthorizedException(errorMessage);
      }
    }

    // Step 4: 登入成功處理
    // session.user = { username: user.useraccount };
    session.user = {
      username: user.useraccount,    // ✅ 建議統一叫 account（與其他程式一致）
      role_type: user.role_type    // ✅ 這是 ApiAccessGuard 會用到的欄位
    };
    const sessionId = session.id;
    const loginTime = new Date();

    const loginLogInfo = {
      username: user.useraccount,
      accountId: user.account_id,
      ip,
      sessionId,
      loginTime,
    };    

    await this.accountService.updateLoginLogs(loginLogInfo);
    await this.accountService.updateAccountStatus(username, 'Y', null);
    await this.accountService.updateFailedLoginAttempts(username, 0);

    return this.authService.login(user);
  }

  @Post('hca_login')
  async hca_login(
    @Body() body: { sn: string; ip: string },
    @Session() session: Record<string, any>,
  ) {

    const { sn, ip } = body;

    // Step 2: 驗證帳號是否存在
    const user = await this.authService.validateUser(sn);
    if (!user) {
      throw new UnauthorizedException('沒有綁定的帳號。');
    }

    // Step 4: 登入成功處理
    // session.user = { username: user.useraccount };
    session.user = {
      username: user.useraccount,    // ✅ 建議統一叫 account（與其他程式一致）
      role_type: user.role_type    // ✅ 這是 ApiAccessGuard 會用到的欄位
    };

    const sessionId = session.id;
    const loginTime = new Date();

    const loginLogInfo = {
      username: user.useraccount,
      accountId: user.account_id,
      ip,
      sessionId,
      loginTime,
    };

    await this.accountService.updateLoginLogs(loginLogInfo);
    await this.accountService.updateAccountStatus(loginLogInfo.username, 'Y', null);
    await this.accountService.updateFailedLoginAttempts(loginLogInfo.username, 0);

    return this.authService.login(user);
  }

  @Post('cdc_login')
  async cdc_login(
    @Body() body: { sn: string; ip: string },
    @Session() session: Record<string, any>,
  ) {

    const { sn, ip } = body;

    // Step 2: 驗證帳號是否存在
    const user = await this.authService.validateUser(sn);
    if (!user) {
      throw new UnauthorizedException('沒有綁定的帳號。');
    }

    // Step 4: 登入成功處理
    // session.user = { username: user.useraccount };
    session.user = {
      username: user.useraccount,    // ✅ 建議統一叫 account（與其他程式一致）
      role_type: user.role_type    // ✅ 這是 ApiAccessGuard 會用到的欄位
    };

    const sessionId = session.id;
    const loginTime = new Date();

    const loginLogInfo = {
      username: user.useraccount,
      accountId: user.account_id,
      ip,
      sessionId,
      loginTime,
    };

    await this.accountService.updateLoginLogs(loginLogInfo);
    await this.accountService.updateAccountStatus(loginLogInfo.username, 'Y', null);
    await this.accountService.updateFailedLoginAttempts(loginLogInfo.username, 0);

    return this.authService.login(user);
  }

  @Post('loginCheck')
  async loginCheck() {
    const login = this.commonService.get('login');
    console.log(login)
    return { allow: login.allow };
  }

  @Post('logout')
  async logout(
    @Session() session: Record<string, any>,
    @Body('kick') kick: boolean
  ) {
    try {
      if (session.user) {
        // 紀錄登出時間和登出方式
        await this.accountService.updateLogoutLogs(session.id, kick);

        // 將 session.destroy 包成 promise
        await new Promise<void>((resolve, reject) => {
          session.destroy((err) => {
            if (err) reject(err);
            else resolve();
          });
        });

        return { message: 'Logout successful' };
      } else {
        return { message: 'No active session found' };
      }
    } catch (error) {
      return { message: 'Logout failed', error: error.message };
    }
  }

  @Post('clear-session')
  clearSession(@Session() session: Record<string, any>) {
    return new Promise((resolve, reject) => {
      session.destroy(err => {
        if (err) {
          console.error('Session destroy failed:', err);
          reject({ success: false });
        } else {
          resolve({ success: true });
        }
      });
    });
  }

  @Post('updatePersonalData')
  async updatePersonalData(
    @Body() body: {
      username: string;
      c_name: string;
      idno: string;
      email: string;
      jobtitle: string;
      cellphone: string;
      original_password: string;
      new_password: string;
      CardBindingStatus: string;
      CdcCardBindingStatus: string;
    },
  ) {
    const {
      username,
      c_name,
      idno,
      email,
      jobtitle,
      cellphone,
      original_password,
      new_password,
      CardBindingStatus,
      CdcCardBindingStatus
    } = body;

    const user = await this.authService.validateUser(username);

    if (!user) {
      throw new UnauthorizedException('帳號或密碼錯誤');
    }

    // 檢查密碼是否正確(修正明碼密碼)
    const isPasswordCorrect = await this.validateAndHashIfPlain(username, original_password, user.password_hash);

    // 更換新密碼
    if (isPasswordCorrect && new_password) {
      const result = await this.saveNewPassword(username, new_password);

      // 如果密碼變更失敗，就直接丟出錯誤（傳給前端）
      if (!result.success) {
        throw new UnauthorizedException(result.message);
      }
    }

    // 密碼錯誤處理
    if (!isPasswordCorrect) {
      let errorMessage: string;

      // 密碼錯誤，處理失敗登入次數
      const failedlogin = user.failedloginattempts + 1;  // 取出失敗登入次數並加 1

      if (failedlogin <= 4) {
        errorMessage = `帳號或密碼錯誤 ${failedlogin} 次，請確認後再試。<br>※連續錯誤 5 次將導致帳號鎖定15分鐘`;
      } else {
        // 格式化時間為 HH:MM
        const lockoutTime = new Date();
        const hours = lockoutTime.getHours().toString().padStart(2, '0');
        const minutes = lockoutTime.getMinutes().toString().padStart(2, '0');
        const formattedTime = `${hours}:${minutes}`;
        lockoutTime.setMinutes(lockoutTime.getMinutes() + 15);

        // 更新帳號狀態
        await this.accountService.updateAccountStatus(username, 'L', lockoutTime);

        errorMessage = `因帳號或密碼錯誤輸入已達 ${failedlogin} 次，帳號已暫時鎖定，<br>請於 ${formattedTime} 之後再嘗試登入`;
      }

      // 更新失敗登入次數
      await this.accountService.updateFailedLoginAttempts(username, failedlogin);

      throw new UnauthorizedException(errorMessage);
    }

    // 整理登入資訊物件
    const userdata = {
      USERNAME: username,
      C_NAME: c_name,
      IDNO: idno,
      EMAIL: email,
      JOBTITLE: jobtitle,
      CELLPHONE: cellphone,
      ACCOUNT_ID: user.account_id,
      DoctorCard: CardBindingStatus,
      CdcCard: CdcCardBindingStatus,
    };

    // 維護個人資料
    const updateResult = await this.accountService.updatePersonalData(userdata);

    if (!updateResult.success) {
      throw new InternalServerErrorException('個人資料更新失敗');
    }

    return { message: '個人資料已成功更新' };
  }

  async validateAndHashIfPlain(username: string, password: string, password_hash: string): Promise<boolean> {
    // 嘗試用 bcrypt 比對密碼（即代表密碼是雜湊過的）
    const isPasswordValid = await bcrypt.compare(password, password_hash);

    if (isPasswordValid) {
      // 密碼驗證通過，代表已是雜湊密碼
      await this.accountService.updateFailedLoginAttempts(username, 0); // 重設失敗次數
      return true;
    }

    // 雜湊比對失敗，可能是資料庫還存著明碼 → 比對明碼
    if (password === password_hash) {
      // 代表資料庫裡是明碼，現在要雜湊再更新
      const AccountUpdated = await this.accountService.updatePassword(username, password);
      await this.passwordHistoryService.updatePasswordHistory(AccountUpdated);
      await this.accountService.updateFailedLoginAttempts(username, 0); // 重設失敗次數

      return true;
    }

    // 兩者都錯，回傳 false
    return false;
  }

  async saveNewPassword(username: string, password: string) {
    try {
      // 查詢帳號
      const account = await this.accountService.findFirst(username);
      if (!account) {
        return {
          success: false,
          message: '帳戶不存在',
          object: [],
        };
      }

      // 取得最近 3 筆密碼紀錄
      const passwordHistory = await this.passwordHistoryService.search(account.ACCOUNT_ID);

      // 比對新密碼是否與過去 3 次相同
      const sameAsHistory = await Promise.all(
        passwordHistory.map(async (history) => {
          const isSame = await bcrypt.compare(password, history.PASSWORD_HASH);
          return isSame;
        })
      );

      // 如果有任何一個密碼與歷史記錄相同，則拒絕更新
      if (sameAsHistory.includes(true)) {
        return {
          success: false,
          message: '新密碼不得與最近3次使用過的密碼相同',
          object: [],
        };
      }

      // 檢查密碼期限
      if (account && !account.IS_FIRST) {
        const passwordModifyDate = new Date(account.PASSWORD_MODIFY_DT).getTime();
        const now = Date.now(); // 直接獲取當前時間的毫秒數

        const oneDay = 24 * 60 * 60 * 1000;
        const diffDays = Math.floor((now - passwordModifyDate) / oneDay);

        // 密碼修改條件(最少使用1天，最多使用90天)
        const minday = diffDays > 1;
        // const maxday = diffDays > 90;

        if (!minday) {
          return {
            success: false,
            message: '禁止變更密碼，需使用密碼超過一天後方可修改',
            object: [],
          };
        }
      }

      // 更新密碼
      const accountUpdated = await this.accountService.updatePassword(username, password);

      // 新密碼存入密碼歷史紀錄
      await this.passwordHistoryService.updatePasswordHistory(accountUpdated);

      // 清除失敗登入次數
      await this.accountService.updateFailedLoginAttempts(username, 0);

      return {
        success: true,
        message: '',
        object: []

      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        object: [],
      };
    }
  }
}
