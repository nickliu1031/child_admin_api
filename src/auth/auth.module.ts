import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { AccountModule } from '../entities/account/account.module';
import { PasswordHistoryModule } from '../entities/passwordHistory/passwordHistory.module';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    AccountModule,
    PassportModule,
    ConfigModule,
    PasswordHistoryModule,
  ],
  providers: [AuthService],
  controllers: [AuthController],
})
export class AuthModule {}
