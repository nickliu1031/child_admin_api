// entities/task/task.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
// import { TaskService } from './task.service';
import { DailyTaskService } from './dailytask.service';
import { WeeklyTaskService } from './weeklytask.service';
import { SchedulerService } from './scheduler.service';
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
  ],
  // providers: [TaskService, SchedulerService, OldDbService],
  // exports: [TaskService, SchedulerService],
  providers: [DailyTaskService, WeeklyTaskService, SchedulerService, OldDbService],
  exports: [DailyTaskService, WeeklyTaskService, SchedulerService],
})
export class TaskModule {}