// entities/task/task.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { HttpModule } from '@nestjs/axios';
import { CommonModule } from '../../common/common.module';
import { SchedulerService } from './scheduler.service';
import { TaskService } from './task.service';
import { ApplyJoinContact } from '../applyjoincontact/apply-join-contact.entity';
import { PriorityList } from '../PriorityList/priority-list.entity';
import { CaseAcceptList } from '../caseAcceptList/case-accept-list.entity';
import { OldDbService } from '../old_db/old_db.service';
import { FormsHead } from '../old_db/entity/formshead.entity';
import { Child } from '../old_db/entity/child.entity';
import { MedicalInstitution } from '../old_db/entity/medicalinstitution.entity';
import { VerificationModule } from '../verification/verification.module';
import { Account } from '../account/account.entity';
import { QSCourseELearning } from '../credit/QS_CourseELearning.entity';
import { QSCourseELearningSection } from '../credit/QS_CourseELearningSection.entity';
import { QSLearningRecord } from '../credit/QS_LearningRecord.entity';
import { QSLearningScore } from '../credit/QS_LearningScore.entity';
import { LBWInfant } from '../LBWInfant/LBWInfant.entity';
import { BirthNotification } from '../BirthNotification/BirthNotification.entity';
import { T_CHMSSDATA } from '../T_CHMSSDATA/T_CHMSSDATA.entity'; //預防保健 第5次
import { T_ReferralData } from '../T_ReferralData/T_ReferralData.entity'; //預防保健 1~4、6次
import { KidsCaseBase } from '../kidsCaseBase/kids-case-base.entity'
import { HospitalOrganModule } from '../hospitalorgan/hospital-organ.module';


import { Childs } from '../childs/childs.entity';
import { OldReferral } from '../old_db/entity/oldreferral.entity';
import { Referral } from '../referral/referral.entity';
import { ModuleFile } from '../Module_File/Module_File.entiry';
import { ModuleImage } from '../Module_Image/Module_Image.entity';
import { OldModuleFile } from '../old_db/entity/module_file.entity';
import { OldModuleImage } from '../old_db/entity/oldmoduleimage.entity';
import { OldHomeCare } from '../old_db/entity/oldhomecare.entity';
import { HomeCare } from '../HomeCare/HomeCare.entity';
import { OldChildCareRecords } from '../old_db/entity/oldchildcarerecords.entity';
import { ChildCareRecords } from '../ChildCareRecords/ChildCareRecords.entity';
import { QuestionMatch } from '../QuestionMatch/QuestionMatch.entity';
import { OldQuestionMatch } from '../old_db/entity/oldquestionmatch.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ApplyJoinContact, CaseAcceptList, PriorityList, Account, QSCourseELearning, QSCourseELearningSection, QSLearningRecord, QSLearningScore, LBWInfant, BirthNotification, KidsCaseBase, T_CHMSSDATA, T_ReferralData, Childs, Referral, ModuleFile, ModuleImage, HomeCare, ChildCareRecords, QuestionMatch]),
    TypeOrmModule.forFeature([FormsHead, Child, MedicalInstitution, OldReferral, OldModuleImage, OldModuleFile, OldHomeCare, OldChildCareRecords, OldQuestionMatch], 'oldConnection'),
    VerificationModule,
    ScheduleModule.forRoot(), // 啟用排程模組
    HttpModule,
    CommonModule,
    HospitalOrganModule
  ],
  providers: [TaskService, SchedulerService, OldDbService],
  exports: [TaskService, SchedulerService],
})
export class TaskModule { }