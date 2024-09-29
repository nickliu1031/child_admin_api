
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VerificationService } from './verification.service';
import { VerificationController } from './verification.controller';
import { ApplyJoinContact } from '../../entities/applyjoincontact/apply-join-contact.entity';
import { VerificationCodeLog } from '../../entities/verificationcodelog/verification-code-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ApplyJoinContact,VerificationCodeLog])],
  controllers: [VerificationController],
  providers: [VerificationService],
})
export class VerificationModule {}
