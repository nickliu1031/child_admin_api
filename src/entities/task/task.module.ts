// entities/task/task.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { SchedulerService } from './scheduler.service';
import { TaskService } from './task.service';
import { ApplyJoinContact } from '../applyjoincontact/apply-join-contact.entity';
import { PriorityList } from '../PriorityList/priority-list.entity';
import { CaseAcceptList } from '../caseAcceptList/case-accept-list.entity';
import { OldDbService } from '../old_db/old_db.service';
import { FormsHead} from '../old_db/entity/formshead.entity';
import { Child } from '../old_db/entity/child.entity';
import { MedicalInstitution } from '../old_db/entity/medicalinstitution.entity';
import { VerificationModule } from '../verification/verification.module';
import { Account } from '../account/account.entity';

@Module({
  imports: [    
    TypeOrmModule.forFeature([ApplyJoinContact, CaseAcceptList, PriorityList, Account]),    
    TypeOrmModule.forFeature([FormsHead, Child, MedicalInstitution], 'oldConnection'),
    VerificationModule,
    ScheduleModule.forRoot(), // 啟用排程模組
  ],
  providers: [TaskService, SchedulerService, OldDbService],
  exports: [TaskService, SchedulerService],
})
export class TaskModule {}