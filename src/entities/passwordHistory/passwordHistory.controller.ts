// import { Controller, Post, Body } from '@nestjs/common';
import { Controller } from '@nestjs/common';
import { PasswordHistoryService } from './passwordHistory.service';
// import { PasswordHistory } from './passwordHistory.entity';

@Controller('password-history')
export class PasswordHistoryController {
  constructor(private readonly passwordHistoryService: PasswordHistoryService) { }

  // @Post('search')
  // async search(@Body() searchParams: any) {
  //   return this.passwordHistoryService.search(searchParams);
  // }


  // @Get(':accountId')
  // async getPasswordHistory(@Param('accountId') accountId: number): Promise<PasswordHistory[]> {
  //   return this.passwordHistoryService.getPasswordHistory(accountId);
  // }

  // @Post()
  // async updatePasswordHistory(@Body() searchParams: any): Promise<PasswordHistory> {
  //   return this.passwordHistoryService.updatePasswordHistory(searchParams);
  // }
}