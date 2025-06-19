import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountService } from './account.service';
import { AccountController } from './account.controller';
import { Account } from './account.entity';
import { VerificationCodeLog } from '../verificationcodelog/verification-code-log.entity';
import { AccountLoginLog } from '../accountLoginLog/accountLoginLog.entity';
import { PasswordHistory } from '../passwordHistory/passwordHistory.entity';
import { PasswordHistoryModule } from '../passwordHistory/passwordHistory.module';
import { HospitalOrganModule } from '../hospitalOrgan/hospital-organ.module';
import { ApiAccessModule } from '../ApiAccess/ApiAccess.module';


@Module({
  imports: [
    TypeOrmModule.forFeature([
      Account,
      VerificationCodeLog, 
      PasswordHistory,
      AccountLoginLog,
    ]),
    PasswordHistoryModule,
    HospitalOrganModule,
    ApiAccessModule
  ],
  controllers: [AccountController],
  providers: [AccountService],
  exports: [AccountService],
})
export class AccountModule {}
