import { Controller, Get, Post, Query, Body, HttpException, HttpStatus } from '@nestjs/common';
import { AccountService } from './account.service';
import { Account } from './account.entity';


@Controller('account')
export class AccountController {
  constructor(
    private readonly accountService: AccountService,
  ) { }

  @Get()
  async findAll(): Promise<Account[]> {
    return this.accountService.findAll();
  }

  @Get('find')
  async findOne(@Query('accountId') accountId: number): Promise<Account> {
    return this.accountService.findOne(accountId);
  }

  @Get('search')
  async search(@Query() searchParams: any) {
    return this.accountService.search(searchParams);
  }

  @Get('searchby')
  async searchby(@Query() searchParams: any) {
    return this.accountService.searchby(searchParams);
  }

  //第一次登入檢核
  @Post('check-first-login')
  async checkFirstLogin(@Body() { username }: { username: string }) {
    const account = await this.accountService.findFirst(username);

    // 檢查帳號是否存在
    if (!account) {
      throw new HttpException('Account not found', HttpStatus.NOT_FOUND);
    }

    // 檢查是否第一次登入
    if (!account.PASSWORD_SALT) {
      return {
        message: '第一次登入，請點擊發送驗證碼.',
        email: account.EMAIL,
        isFirstLogin: true,
      };
    }

    return {
      message: '第一次登入.',
      isFirstLogin: false,
    };
  }

  //檢查帳號狀態
  @Post('check-account-status')
  async checkAccountStatus(@Body() { username }: { username: string }) {
    const account = await this.accountService.findFirst(username);

    // 檢查帳號是否存在
    if (!account) {
      // throw new HttpException('Account not found', HttpStatus.NOT_FOUND);
      return {
        message: `無效的帳號，請重新確認`,
        allowLogin: false,
        // lockoutUntil: account.LockoutUntil,
      };
    }

    // 檢查是否允許登入
    if (account.STATUS === 'N') {
      return {
        message: '帳號已停用',
        allowLogin: false,
      };
    }

    // 檢查帳號是否鎖定
    if (account.STATUS === 'L') {
      // 檢查帳號鎖定時間是否已過期
      if (account.LockoutUntil) {
        if (account.FailedLoginAttempts >= 5 && new Date(account.LockoutUntil) > new Date()) {
          // 格式化時間為 HH:MM
          const lockoutTime = new Date(account.LockoutUntil);
          const hours = lockoutTime.getHours().toString().padStart(2, '0');
          const minutes = lockoutTime.getMinutes().toString().padStart(2, '0');
          const formattedTime = `${hours}:${minutes}`;

          // 帳號鎖定時間尚未到期
          return {
            message: `因密碼輸入錯誤已達 5 次，帳號已暫時鎖定，<br>請於 ${formattedTime} 之後再嘗試登入。`,
            allowLogin: false,
          };
        } else {
          // 帳號鎖定時間已過期，自動解鎖
          this.unlockAccount(username)

          return {
            allowLogin: true,
          };
        }
      } else {
        // 帳號鎖定時間已過期，自動解鎖
        this.unlockAccount(username)

        return {
          allowLogin: true,
        };
      }
    } else {
      // 帳號鎖定時間已過期，自動解鎖
      this.unlockAccount(username)

      return {
        allowLogin: true,
      };
    }
  }

  async unlockAccount(username: string) {
    // 帳號鎖定時間已過期，自動解鎖
    await this.accountService.updateAccountStatus(username, 'Y', null);
    await this.accountService.updateFailedLoginAttempts(username, 0);
  }

  // 發送密碼變更驗證碼
  @Post('send-password-VerificationCode')
  async sendPasswordVerificationCode(@Body() { username }: { username: string }) {
    this.accountService.sendVerificationCode(username);
  }

  // 驗證碼驗證並更新密碼
  @Post('set-password')
  async setPassword(
    @Body()
    {
      username,
      verificationCode,
      password,
    }: { username: string; verificationCode: string; password: string },
  ) {
    try {
      // 驗證驗證碼
      await this.accountService.validateVerificationCode(username, verificationCode);

      // 更新密碼
      await this.accountService.updatePassword(username, password);


      return {
        success: true,
        message: '',
        object: []

      };

    } catch (error) {
      return {
        success: false,
        message: '密碼變更失敗:' + error.message,
        object: [],
      };
    }
  }
}
