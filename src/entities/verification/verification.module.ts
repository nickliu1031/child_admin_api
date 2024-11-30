import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VerificationService } from './verification.service';
import { VerificationController } from './verification.controller';
import { ApplyJoinContact } from '../../entities/applyjoincontact/apply-join-contact.entity';
import { VerificationCodeLog } from '../../entities/verificationcodelog/verification-code-log.entity';
import { PhoneVerificationCodeLog } from '../Phoneverificationcodelog/phoneverification-code-log.entity';
import { PriorityList } from '../PriorityList/priority-list.entity';
import { CommonModule } from '../../common/common.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ApplyJoinContact, VerificationCodeLog, PhoneVerificationCodeLog, PriorityList]),
    CommonModule,
  ],
  controllers: [VerificationController],
  providers: [VerificationService],
})
export class VerificationModule {}
