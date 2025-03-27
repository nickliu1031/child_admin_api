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

  // @Get('getAccountList')
  // async getAccountList(@Query() searchParams: any) {
  //   return this.accountService.getAccountList(searchParams);
  // }

  //第一次登入檢核
  @Post('check-first-login')
  async checkFirstLogin(@Body() { username }: { username: string }) {
    const account = await this.accountService.findFirst(username);

    if (!account) {
      throw new HttpException('Account not found', HttpStatus.NOT_FOUND);
    }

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

  // 發送密碼變更驗證碼
  @Post('send-password-VerificationCode')
  async sendPasswordVerificationCode(@Body() { username }: { username: string }){
    // const verificationCode = this.accountService.sendVerificationCode(username);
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
        // const updatedAccount = await this.accountService.updatePassword(username, password);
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
