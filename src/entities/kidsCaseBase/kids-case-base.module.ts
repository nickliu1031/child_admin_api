import { ApplyJoinContactModule } from '../applyjoincontact/apply-join-contact.module';
import { Childs } from '../childs/childs.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KidsCaseBaseService } from './kids-case-base.service';
import { KidsCaseBaseController } from './kids-case-base.controller';
import { KidsCaseBase } from './kids-case-base.entity';
import { DoctorJobRules } from './doctorJobRules.entity';
import { FormsHead } from '../old_db/entity/formshead.entity';
import { ModuleImage } from '../Module_Image/Module_Image.entity';
import { ModuleFile } from '../Module_File/Module_File.entiry';
import { AccountModule } from '../account/account.module';
import { HospitalOrganModule } from '../hospitalorgan/hospital-organ.module';
import { ChildQuestion } from '../ChildQuestion/ChildQuestion.entity';
import { HomeCare } from '../HomeCare/HomeCare.entity'
import { QuestionMatch } from '../QuestionMatch/QuestionMatch.entity'
import { Referral } from '../referral/Referral.entity'
import { ChildCareRecords } from '../ChildCareRecords/ChildCareRecords.entity'
import { PreventiveHealthCare } from '../PreventiveHealthCare/PreventiveHealthCare.entity'
import { T_ReferralData } from '../T_ReferralData/T_ReferralData.entity';
import { T_CHMSSDATA } from '../T_CHMSSDATA/T_CHMSSDATA.entity'

@Module({
  imports: [TypeOrmModule.forFeature(
    [
      KidsCaseBase, 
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
      T_CHMSSDATA
    ]),
    AccountModule,
    HospitalOrganModule,
    ApplyJoinContactModule
  ],    
  controllers: [KidsCaseBaseController],
  providers: [KidsCaseBaseService],
})
export class KidsCaseBaseModule {}
