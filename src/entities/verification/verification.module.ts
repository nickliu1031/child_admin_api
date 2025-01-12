import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VerificationService } from './verification.service';
import { ApplyJoinContactService } from '../applyjoincontact/apply-join-contact.service';
import { VerificationController } from './verification.controller';
import { ApplyJoinContact } from '../../entities/applyjoincontact/apply-join-contact.entity';
import { VerificationCodeLog } from '../../entities/verificationcodelog/verification-code-log.entity';
import { PhoneVerificationCodeLog } from '../Phoneverificationcodelog/phoneverification-code-log.entity';
import { PriorityList } from '../PriorityList/priority-list.entity';
import { CommonModule } from '../../common/common.module';
import { CaseAcceptList } from '../caseAcceptList/case-accept-list.entity';
import { Account } from '../account/account.entity';
import { CityAreaModule } from '../cityarea/cityarea.module';
import { FormsHead} from '../old_db/entity/formshead.entity';
import { Child } from '../old_db/entity/child.entity';
import { MedicalInstitution } from '../old_db/entity/medicalinstitution.entity';
import { OldDbService } from '../old_db/old_db.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApplyJoinContact, 
      VerificationCodeLog, 
      PhoneVerificationCodeLog, 
      PriorityList, 
      CaseAcceptList, 
      Account,
    ]),
    TypeOrmModule.forFeature([FormsHead, Child, MedicalInstitution], 'oldConnection'),
    CommonModule,
    CityAreaModule,
  ],
  controllers: [VerificationController],
  providers: [
    VerificationService, 
    ApplyJoinContactService,
    OldDbService
  ],
  exports: [VerificationService],
})
export class VerificationModule {}
