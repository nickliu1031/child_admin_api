import { Controller, Get, Post, Query, Body, Param } from '@nestjs/common';
import { PasswordHistoryService } from './passwordHistory.service';
import { PasswordHistory } from './passwordHistory.entity';

@Controller('password-history')
export class PasswordHistoryController {
  constructor(private readonly passwordHistoryService: PasswordHistoryService) { }

  @Get('search')
  async search(@Query() searchParams: any) {
    return this.passwordHistoryService.search(searchParams);
  }

  @Get(':accountId')
  async getPasswordHistory(@Param('accountId') accountId: number): Promise<PasswordHistory[]> {
    return this.passwordHistoryService.getPasswordHistory(accountId);
  }

  @Post()
  async updatePasswordHistory(@Body() searchParams: any): Promise<PasswordHistory> {
    return this.passwordHistoryService.updatePasswordHistory(searchParams);
  }
}