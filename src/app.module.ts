import { Module, DynamicModule } from '@nestjs/common';
import { MiddlewareConsumer } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import * as session from 'express-session';
import { ServeStaticModule } from '@nestjs/serve-static';

//module
import { CityAreaModule } from './entities/cityarea/cityarea.module';
import { HospitalOrganModule } from './entities/hospitalorgan/hospital-organ.module';
import { ApplyJoinContactModule } from './entities/applyjoincontact/apply-join-contact.module';
import { CodeDtlModule } from './entities/codedtl/code-dtl.module';
import { CaptchaModule } from './entities/captcha/captcha.module';
import { join, resolve } from 'path';
import { MailerModule } from '@nestjs-modules/mailer';
import { VerificationModule } from './entities/verification/verification.module';
import { AuthModule } from './auth/auth.module';
import { QADataModule } from './entities/qadata/qadata.module';
import { TaskModule } from './entities/task/task.module';
import { NewsModule } from './entities/news/news.module';
import { PasswordHistoryModule } from './entities/passwordHistory/passwordHistory.module';
import { AccountModule } from './entities/account/account.module';
import { CaseManagerBindingModule } from './entities/CaseManagerBinding/CaseManagerBinding.module';
import { CommonModule } from './common/common.module';
import { PageAccessModule } from './entities/PageAccess/PageAccess.module';
import { ApiAccessModule } from './entities/ApiAccess/ApiAccess.module';
import { CreditModule } from './entities/credit/credit.module';
import { videosModule } from './entities/videos/videos.module';
import { KidsCaseBaseModule } from './entities/kidsCaseBase/kids-case-base.module'
import { BirthNotificationModule } from './entities/BirthNotification/BirthNotification.module'
import { ReportModule } from './entities/report/report.module'

//controller
import { ProxyController } from './proxy.controller';
import { FileUploadController } from './entities/fileUpload/fileUpload.controller';

//service
import { VerificationService } from './entities/verification/verification.service';
import { ProxyService } from './proxy.service';
import { CommonService } from './common/common.service';
import { OldDbService } from './entities/old_db/old_db.service';

//entity
import { Account } from './entities/account/account.entity';
import { AccountLoginLog } from './entities/accountLoginLog/accountLoginLog.entity';
import { AccountRole } from './entities/accountRole/accountRole.entity';
import { ApplyJoinContact } from './entities/applyjoincontact/apply-join-contact.entity';
import { Attachment } from './entities/attachment/attachment.entity';
import { CaseAcceptList } from './entities/caseAcceptList/case-accept-list.entity';
import { CityArea } from './entities/cityarea/cityarea.entity';
import { CodeDtl } from './entities/codedtl/code-dtl.entity';
import { HealthPromotion } from './entities/healthPromotion/health-promotion.entity';
import { HealthWeb } from './entities/healthWeb/health-web.entity';
import { HospitalOrgan } from './entities/hospitalorgan/hospital-organ.entity';
import { HospitalDoctor } from './entities/hospitalorgan/HospitalDoctor.entity';
import { HospitalCaseManager } from './entities/CaseManagerBinding/HospitalCaseManager.entity';
import { KidsCaseBase } from './entities/kidsCaseBase/kids-case-base.entity';
import { Navbar } from './entities/navbar/navbar.entity';
import { NavbarContent } from './entities/navbarContent/navbar-content.entity';
import { News } from './entities/news/news.entity';
import { PGroup } from './entities/pgroup/pgroup.entity';
import { PhoneVerificationCodeLog } from './entities/Phoneverificationcodelog/phoneverification-code-log.entity';
import { PriorityList } from './entities/PriorityList/priority-list.entity';
import { Program } from './entities/program/program.entity';
import { ProgramRole } from './entities/programRole/program-role.entity';
import { QAData } from './entities/qadata/qadata.entity';
import { Role } from './entities/role/role.entity';
import { Unit } from './entities/unit/unit.entity';
import { VerificationCodeLog } from './entities/verificationcodelog/verification-code-log.entity';
import { PasswordHistory } from './entities/passwordHistory/passwordHistory.entity';
import { CaseManagerBinding } from './entities/CaseManagerBinding/CaseManagerBinding.entity';
import { FormsHead } from './entities/old_db/entity/formshead.entity';
import { Child } from './entities/old_db/entity/child.entity';
import { MedicalInstitution } from './entities/old_db/entity/medicalinstitution.entity';
import { PageAccess } from './entities/PageAccess/PageAccess.entity';
import { ApiAccess } from './entities/ApiAccess/ApiAccess.entity';
import { DoctorJobRules } from './entities/kidsCaseBase/doctorJobRules.entity'
import { ModuleImage } from './entities/Module_Image/Module_Image.entity'
import { ModuleFile } from './entities/Module_File/Module_File.entiry'
import { Childs } from './entities/childs/childs.entity'
import { ChildQuestion } from './entities/ChildQuestion/ChildQuestion.entity'
import { HomeCare } from './entities/HomeCare/HomeCare.entity'
import { QuestionMatch } from './entities/QuestionMatch/QuestionMatch.entity'
import { Referral } from './entities/referral/referral.entity'
import { ChildCareRecords } from './entities/ChildCareRecords/ChildCareRecords.entity'
import { PreventiveHealthCare } from './entities/PreventiveHealthCare/PreventiveHealthCare.entity'
import { T_ReferralData } from './entities/T_ReferralData/T_ReferralData.entity'
import { T_CHMSSDATA } from './entities/T_CHMSSDATA/T_CHMSSDATA.entity'

import { QSCourseELearning } from './entities/credit/QS_CourseELearning.entity';
import { QSCourseELearningSection } from './entities/credit/QS_CourseELearningSection.entity';
import { QSLearningRecord } from './entities/credit/QS_LearningRecord.entity';
import { QSLearningScore } from './entities/credit/QS_LearningScore.entity';

import { Video } from './entities/videos/videos.entity';
import { LBWInfant } from './entities/LBWInfant/LBWInfant.entity';
import { BirthNotification } from './entities/BirthNotification/BirthNotification.entity';
import { OldReferral } from './entities/old_db/entity/oldreferral.entity';
import { OldModuleImage } from './entities/old_db/entity/oldmoduleimage.entity';
import { OldModuleFile } from './entities/old_db/entity/module_file.entity';
import { OldHomeCare } from './entities/old_db/entity/oldhomecare.entity';
import { OldChildCareRecords } from './entities/old_db/entity/oldchildcarerecords.entity';
import { OldQuestionMatch } from './entities/old_db/entity/oldquestionmatch.entity';

@Module({
})
export class AppModule {
  static forRoot(config: any): DynamicModule {
    return {
      module: AppModule,
      imports: [
        ServeStaticModule.forRoot({
          rootPath: resolve(process.cwd(), '..', 'uploads'),
          serveRoot: '/uploads',
        }),
        ConfigModule.forRoot({
          isGlobal: true, // 設置為全局使用，所有模組可直接使用
          envFilePath: join(__dirname, '../src/.env'),
        }),
        CommonModule,
        TypeOrmModule.forRoot({
          name: 'oldConnection',
          type: config.secondary.type,
          host: config.secondary.host,
          password: config.secondary.password,
          port: config.secondary.port,
          username: config.secondary.username,
          database: config.secondary.database,
          entities: [
            FormsHead,
            Child,
            MedicalInstitution,
            OldReferral,
            OldModuleFile,
            OldModuleImage,
            OldHomeCare,
            OldChildCareRecords,
            OldQuestionMatch,
          ],
          options: {
            encrypt: config.secondary.encrypt || false, // 預設為 false，可根據需求從配置中設定
            enableArithAbort: config.secondary.enableArithAbort || true, // 預設為 true
          },
          extra: {
            requestTimeout: 30000 // 延長 request timeout 為 30 秒
          },
          synchronize: false,
          logging: (process.env.NODE_ENV === 'debug') ? true : false //除錯時 可以轉出sql
        }),
        TypeOrmModule.forRootAsync({
          imports: [CommonModule],
          inject: [CommonService],
          useFactory: (commonService: CommonService) => {
            const dbConfig = commonService.getDatabaseConfig();

            return {
              type: 'mssql',
              host: dbConfig.host,
              port: parseInt(dbConfig.port, 10),
              username: dbConfig.username,
              password: dbConfig.password,
              database: dbConfig.database,
              entities: [
                Account,
                AccountLoginLog,
                AccountRole,
                ApplyJoinContact,
                Attachment,
                CaseAcceptList,
                CityArea,
                CodeDtl,
                HealthPromotion,
                HealthWeb,
                HospitalOrgan,
                HospitalDoctor,
                HospitalCaseManager,
                KidsCaseBase,
                Navbar,
                NavbarContent,
                News,
                PGroup,
                PhoneVerificationCodeLog,
                PriorityList,
                Program,
                ProgramRole,
                QAData,
                Role,
                Unit,
                VerificationCodeLog,
                PasswordHistory,
                CaseManagerBinding,
                PageAccess,
                ApiAccess,
                QSCourseELearning,
                QSCourseELearningSection,
                QSLearningRecord,
                QSLearningScore,
                Video,
                LBWInfant,
                BirthNotification,
                DoctorJobRules,
                FormsHead,
                ModuleImage,
                ModuleFile,
                Childs,
                ChildQuestion,
                HomeCare,
                QuestionMatch,
                Referral,
                ChildCareRecords,
                PreventiveHealthCare,
                T_ReferralData,
                T_CHMSSDATA,
              ],
              synchronize: false, // 請根據需求設定為 true 或 false
              logging: (process.env.NODE_ENV === 'debug') ? true : false, //除錯時 可以轉出sql
              options: {
                encrypt: dbConfig.encrypt || false, // 預設為 false，可根據需求從配置中設定
                enableArithAbort: dbConfig.enableArithAbort || true, // 預設為 true
              },

            };
          },
        }),
        TypeOrmModule.forFeature([FormsHead, Child, MedicalInstitution], 'oldConnection'),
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
        TaskModule,
        NewsModule,
        PasswordHistoryModule,
        AccountModule,
        CaseManagerBindingModule,
        PageAccessModule,
        ApiAccessModule,
        CreditModule,
        videosModule,
        KidsCaseBaseModule,
        BirthNotificationModule,
        ReportModule
      ],
      controllers: [
        ProxyController,
        FileUploadController,
      ],
      providers: [
        OldDbService,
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
    }
  }

  // Session 過期時間
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(
        session({
          secret: 'uCGTj0RLkokF7RWLAk1dKPvsOvjOxV976Koil9MPewTl3IIqqnFPEvnLM6gSV+egVBfllh368kTy+z/OeJnIKVf8y0B2GdL+PA6cEIor8qCRgTwz5Iygv5N+HqiyerKl', // 替換為安全的密鑰
          resave: false, // 不強制儲存 Session
          saveUninitialized: false, // 不存空的 Session
          cookie: {
            maxAge: 24 * 60 * 60 * 1000, // 24小時
            secure: false
          }, // HTTPS 設定時需要設為 true
        }),
      )
      .forRoutes('*');
  }
}
