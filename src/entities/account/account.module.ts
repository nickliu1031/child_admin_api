import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountService } from './account.service';
import { AccountController } from './account.controller';
import { Account } from './account.entity';
import { VerificationCodeLog } from '../verificationcodelog/verification-code-log.entity';


@Module({
  imports: [TypeOrmModule.forFeature([Account,VerificationCodeLog])],
  controllers: [AccountController],
  providers: [AccountService],
  exports: [AccountService],
})
export class AccountModule {}
