// entities/task/task.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskService } from './task.service';
import { SchedulerService } from './scheduler.service';
import { ApplyJoinContact } from '../applyjoincontact/apply-join-contact.entity';
import { OldDbService } from '../old_db/old_db.service';
import { FormsHead} from '../old_db/entity/formshead.entity';
import { Child } from '../old_db/entity/child.entity';
import { MedicalInstitution } from '../old_db/entity/medicalinstitution.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ApplyJoinContact]),
    TypeOrmModule.forFeature([FormsHead, Child, MedicalInstitution], 'oldConnection')
  ],
  providers: [TaskService, SchedulerService, OldDbService],
  exports: [TaskService, SchedulerService],
})
export class TaskModule {}