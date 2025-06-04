import { Controller, Get, Post, Query, Body, HttpException, HttpStatus, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { AccountService } from './account.service';
// import { Account } from './account.entity';
import { PasswordHistoryService } from '../passwordHistory/passwordHistory.service';
import * as bcrypt from 'bcrypt';


@Controller('account')
export class AccountController {
  constructor(
    private readonly accountService: AccountService,
    private readonly passwordHistoryService: PasswordHistoryService,
  ) { }

  // @Post()
  // async findAll(): Promise<Account[]> {
  //   return this.accountService.findAll();
  // }

  // @Get('find')
  // async findOne(@Query('accountId') accountId: number): Promise<Account> {
  //   return this.accountService.findOne(accountId);
  // }

  // @Get('search')
  // async search(@Query() searchParams: any) {
  //   if (searchParams.unit_id === null || searchParams.unit_id === undefined) {
  //     searchParams.unit_id = '';
  //   }

  //   if (searchParams.role_type && typeof searchParams.role_type === 'string') {
  //     searchParams.role_type = searchParams.role_type.split(',');
  //   }

  //   return this.accountService.search(searchParams);
  // }
  @Post('search')
  async search(@Body() searchParams: any) {
    if (searchParams.unit_id === null || searchParams.unit_id === undefined) {
      searchParams.unit_id = '';
    }

    if (searchParams.role_type && typeof searchParams.role_type === 'string') {
      searchParams.role_type = searchParams.role_type.split(',');
    }

    return this.accountService.search(searchParams);
  }

  // @Get('searchby')
  // async searchby(@Query() searchParams: any) {
  //   return this.accountService.searchby(searchParams);
  // }
  @Post('searchby')
  async searchby(@Body() searchParams: any) {
    return this.accountService.searchby(searchParams);
  }

  // 帳號管理搜尋用
  @Post('accountMgmtSearch')
  async accountMgmtSearch(@Body() searchParams: any) {
    // 字串或數字轉成陣列
    if (searchParams.status && typeof searchParams.status === 'string') {
      searchParams.status = searchParams.status.split(',');
    }

    if (searchParams.role_type && typeof searchParams.role_type === 'string') {
      searchParams.role_type = searchParams.role_type.split(',');
    }

    if (searchParams.unit_id) {
      if (typeof searchParams.unit_id === 'string') {
        searchParams.unit_id = searchParams.unit_id.split(',').map(Number);
      } else if (typeof searchParams.unit_id === 'number') {
        searchParams.unit_id = [searchParams.unit_id];
      }
    }

    return this.accountService.accountMgmtSearch(searchParams);
  }

  // 帳號管理搜尋用
  @Get('accountMgmtOrganList')
  async accountMgmtOrganList(@Query() searchParams: any) {
    // 檢查是否是字串格式的值，並轉換為陣列
    if (searchParams.OrganType && typeof searchParams.OrganType === 'string') {
      searchParams.OrganType = searchParams.OrganType.split(',');
    }

    return this.accountService.accountMgmtOrganList(searchParams);
  }

  // 新增帳號
  @Post('addAccount')
  async addAccount(@Body() searchParams: any): Promise<any> {
    return this.accountService.addAccount(searchParams);
  }

  // 更新帳號
  @Post('updateAccount')
  async updateAccount(@Body() updateParams: any): Promise<any> {
    return this.accountService.updateAccount(updateParams);
  }

  // 新增醫師資料
  @Post('addDoctorData')
  async addDoctorData(@Body() updateParams: any): Promise<any> {
    return this.accountService.addDoctorData(updateParams);
  }

  // 變更帳號狀態
  @Post('changeStatus')
  async onChangeStatus(@Body() data: any): Promise<{ ACCOUNT_ID: number }> {
    try {
      // 呼叫服務並確保異步操作正確執行
      await this.accountService.changeAccountStatus(data);

      // 修正點: 確保回傳 ACCOUNT_ID
      return { ACCOUNT_ID: data.account_id };

    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      } else {
        console.error('錯誤詳情:', error);
        throw new InternalServerErrorException('提交資料失敗，請稍後重試');
      }
    }
  }

  // 第一次登入檢核
  @Post('check-first-login')
  async checkFirstLogin(@Body() { username }: { username: string }) {
    const account = await this.accountService.findFirst(username);

    // 檢查帳號是否存在
    if (!account) {
      throw new HttpException('Account not found', HttpStatus.NOT_FOUND);
    }

    // 檢查是否第一次登入
    if (account.IS_FIRST) {
      return {
        success: true,
        message: '首次登入，請設定新密碼',
        email: account.EMAIL,
        object: [],
      };
    }

    return {
      success: false,
      object: [],
    };
  }

  // 檢查密碼期限
  @Post('check_password_expiration')
  async checkPasswordExpiration(@Body() { username }: { username: string }) {
    const account = await this.accountService.findFirst(username);

    // 檢查密碼期限
    if (account && !account.IS_FIRST) {
      const passwordModifyDate = new Date(account.PASSWORD_MODIFY_DT).getTime();
      const now = Date.now(); // 直接獲取當前時間的毫秒數

      const oneDay = 24 * 60 * 60 * 1000;
      const diffDays = Math.floor((now - passwordModifyDate) / oneDay);

      // 密碼修改條件(最少使用1天，最多使用90天)
      // const minday = diffDays > 1;
      const maxday = diffDays > 90;

      return {
        success: maxday, // true 表示密碼過期，false 表示未過期
        message: maxday
          ? '您的密碼已超過 90 天未變更，請立即更新以確保帳戶安全。'
          : '您的密碼仍在有效期限內。',
        object: [],
      };
    }
    // 如果找不到帳戶，回傳失敗訊息，避免回傳 undefined
    return {
      success: false,
      message: '無法查詢到帳戶資訊。',
      object: [],
    };
  }

  // 檢查帳號狀態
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
            message: `因密碼輸入錯誤已達 5 次，帳號已暫時鎖定，<br>請於 ${formattedTime} 之後再嘗試登入`,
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
      return {
        allowLogin: true,
      };
    }
  }

  // 帳號鎖定時間已過期，自動解鎖
  async unlockAccount(username: string) {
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
        passwordHistory.map(async (history, index) => {
          console.log(`Comparing password with history[${index}]: ${history.PASSWORD_HASH}`);
          const isSame = await bcrypt.compare(password, history.PASSWORD_HASH);
          console.log(`Comparison result for history[${index}]: ${isSame}`);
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
            message: '禁止變更密碼，需使用密碼超過一天後方可修改。',
            object: [],
          };
        }
      }

      // 更新密碼
      const AccountUpdated = await this.accountService.updatePassword(username, password);

      // 更新密碼變更紀錄
      await this.passwordHistoryService.updatePasswordHistory(AccountUpdated);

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
