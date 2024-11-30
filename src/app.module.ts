import { Module } from '@nestjs/common';
import { MiddlewareConsumer } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CityAreaModule } from './entities/cityarea/cityarea.module';
import { HospitalOrganModule } from './entities/hospitalorgan/hospital-organ.module';
import { ApplyJoinContactModule } from './entities/applyjoincontact/apply-join-contact.module';
import { CodeDtlModule } from './entities/codedtl/code-dtl.module';
import { CaptchaModule } from './entities/captcha/captcha.module';
import { join } from 'path';
import { MailerModule } from '@nestjs-modules/mailer';
import { VerificationModule } from './entities/verification/verification.module';
import { VerificationService } from './entities/verification/verification.service';
import { AuthModule } from './auth/auth.module'; // 匯入 AuthModule
import { QADataModule } from './entities/qadata/qadata.module';
//Proxy 暫未使用
import { ProxyController } from './proxy.controller';
import { ProxyService } from './proxy.service';


import { CommonModule } from './common/common.module';
import { CommonService } from './common/common.service';

import * as session from 'express-session';



@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // 設置為全局使用，所有模組可直接使用
      envFilePath: join(__dirname, '../src/.env'),
    }),
    CommonModule,
    TypeOrmModule.forRootAsync({
      imports: [CommonModule],
      inject: [CommonService],
      useFactory: (commonService: CommonService) => {
        const dbConfig = commonService.getDatabaseConfig(); 
        console.log('Database Config:', dbConfig);

        return {
          type: 'mssql',
          host: dbConfig.host,
          port: parseInt(dbConfig.port, 10),
          username: dbConfig.username,
          password: dbConfig.password,
          database: dbConfig.database,
          entities: [__dirname + '/**/*.entity{.ts,.js}'],
          synchronize: false, // 請根據需求設定為 true 或 false
          logging: true, // 啟用查詢日誌
          options: {
            encrypt: dbConfig.encrypt || false, // 預設為 false，可根據需求從配置中設定
            enableArithAbort: dbConfig.enableArithAbort || true, // 預設為 true
          },

        };
      },
    }),
    // MailerModule.forRoot({
    //   transport: {
    //     host: 'smtp.gmail.com', // Gmail SMTP 伺服器
    //     port: 465, // 使用 SSL
    //     secure: true,
    //     auth: {
    //       user: 'newdocforkids@gmail.com',
    //       pass: 'mvyd lslo wijk btws', //需輸入gmail應用程式密碼
    //     },
    //   },
    //   defaults: {
    //     from: '"幼兒專責系統" <newdocforkids@gmail.com>', // 寄件人
    //   },
    // }),
    MailerModule.forRootAsync({
      imports: [CommonModule],
      useFactory: (commonService: CommonService) => commonService.getMailerConfig(),
      inject: [CommonService],
    }),   
    CityAreaModule,
    HospitalOrganModule,
    ApplyJoinContactModule,
    CodeDtlModule,
    CaptchaModule,
    VerificationModule,
    AuthModule,
    QADataModule,
  ],
  controllers: [ProxyController],
  providers: [
    ProxyService,
    {
      provide: VerificationService, 
      useFactory: (commonService: CommonService) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const config = commonService.getSmsConfig(); 
      },
      inject: [CommonService],     
    },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(
        session({
          secret: 'uCGTj0RLkokF7RWLAk1dKPvsOvjOxV976Koil9MPewTl3IIqqnFPEvnLM6gSV+egVBfllh368kTy+z/OeJnIKVf8y0B2GdL+PA6cEIor8qCRgTwz5Iygv5N+HqiyerKl', // 替換為安全的密鑰
          resave: false, // 不強制儲存 Session
          saveUninitialized: false, // 不存空的 Session
          cookie: {
            maxAge: 10 * 1000, // 設置 Session 過期時間（30 分鐘，單位為毫秒） 
            secure: false }, // HTTPS 設定時需要設為 true
        }),
      )
      .forRoutes('*');
  }
}
