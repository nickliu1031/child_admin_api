import { Controller, Get, Post, Query, Body } from '@nestjs/common';
import { AccountService } from './account.service';
import { Account } from './account.entity';

@Controller('account')
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Post()
  async create(@Body() data: Partial<Account>): Promise<Account> {
    return this.accountService.create(data);
  }

  @Get()
  async findAll(): Promise<Account[]> {
    return this.accountService.findAll();
  }

  @Get('find')
  async findOne(@Query('accountId') accountId: number): Promise<Account> {
    return this.accountService.findOne(accountId);
  }

  @Post('search')
  async search(@Body() searchParams: any) {
    return this.accountService.search(searchParams);
  }
}
