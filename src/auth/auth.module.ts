import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { AccountModule } from '../entities/account/account.module';
// import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
// import { JwtStrategy } from './jwt.strategy';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    AccountModule,
    PassportModule,
    ConfigModule,
    // JwtModule.registerAsync({
    //   imports: [ConfigModule],
    //   inject: [ConfigService],
    //   useFactory: async (configService: ConfigService) => ({
    //     secret: configService.get<string>('JWT_SECRET') || 'defaultSecret', // 從環境變數取得 JWT 秘鑰
    //     signOptions: { expiresIn: '3600s' }, // 設定 JWT 過期時間
    //   }),
    // }),
  ],
  providers: [AuthService], // JwtStrategy
  controllers: [AuthController],
})
export class AuthModule {}
