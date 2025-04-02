import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountService } from './account.service';
import { AccountController } from './account.controller';
import { Account } from './account.entity';
import { VerificationCodeLog } from '../verificationcodelog/verification-code-log.entity';
import { PasswordHistory } from '../passwordHistory/passwordHistory.entity';
import { PasswordHistoryModule } from '../passwordHistory/passwordHistory.module';


@Module({
  imports: [
    TypeOrmModule.forFeature([
      Account,
      VerificationCodeLog, 
      PasswordHistory,
    ]),
    PasswordHistoryModule,
  ],
  controllers: [AccountController],
  providers: [AccountService],
  exports: [AccountService],
})
export class AccountModule {}
