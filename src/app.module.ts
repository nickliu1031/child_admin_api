import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CityAreaModule } from './entities/cityarea/cityarea.module';
import { HospitalOrganModule } from './entities/hospitalorgan/hospital-organ.module';
import { ApplyJoinContactModule } from './entities/applyjoincontact/apply-join-contact.module';
import { CaptchaModule } from './entities/captcha/captcha.module';
import { join } from 'path';
import { MailerModule } from '@nestjs-modules/mailer';
import { VerificationModule } from './entities/verification/verification.module';
import { AuthModule } from './auth/auth.module'; // 匯入 AuthModule

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // 設置為全局使用，所有模組可直接使用
      envFilePath: join(__dirname, '../src/.env'),
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        console.log(configService.get<string>('DB_HOST'));
        console.log(configService.get<string>('DB_PORT'));
        console.log(configService.get<string>('DB_USERNAME'));
        console.log(configService.get<string>('DB_PASSWORD'));
        console.log(configService.get<string>('DB_DATABASE'));
        return {
          type: 'mssql',
          host: configService.get<string>('DB_HOST'),
          port: parseInt(configService.get<string>('DB_PORT'), 10),
          username: configService.get<string>('DB_USERNAME'),
          password: configService.get<string>('DB_PASSWORD'),
          database: configService.get<string>('DB_DATABASE'),
          entities: [__dirname + '/**/*.entity{.ts,.js}'],
          synchronize: false,
          logging: true,
          options: {
            encrypt: false,
            enableArithAbort: true,
          },
        };
      },
    }),
    MailerModule.forRoot({
      transport: {
        host: 'smtp.gmail.com', // Gmail SMTP 伺服器
        port: 465, // 使用 SSL
        secure: true,
        auth: {
          user: 'newdocforkids@gmail.com',
          pass: 'mvyd lslo wijk btws', //需輸入gmail應用程式密碼
        },
      },
      defaults: {
        from: '"幼兒專責系統" <newdocforkids@gmail.com>', // 寄件人
      },
    }),
    CityAreaModule,
    HospitalOrganModule,
    ApplyJoinContactModule,
    CaptchaModule,
    VerificationModule,
    AuthModule,
  ],
})
export class AppModule {}
