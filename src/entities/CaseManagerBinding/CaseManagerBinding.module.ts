
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaseManagerBindingService } from './CaseManagerBinding.service';
import { CaseManagerBindingController } from './CaseManagerBinding.controller';
import { CaseManagerBinding } from './CaseManagerBinding.entity';
import { Account } from '../account/account.entity';
import { AccountModule } from '../account/account.module'
import { HospitalOrgan } from './../hospitalorgan/hospital-organ.entity';
import { HospitalCaseManager } from './HospitalCaseManager.entity'
import { HospitalDoctor } from './../hospitalorgan/HospitalDoctor.entity'
import { ApiAccessModule } from '../ApiAccess/ApiAccess.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CaseManagerBinding,
      Account,
      HospitalOrgan,
      HospitalCaseManager,
      HospitalDoctor 
    ]),
    AccountModule,
    ApiAccessModule
  ],
  controllers: [CaseManagerBindingController],
  providers: [CaseManagerBindingService],
  exports: [CaseManagerBindingService],
})
export class CaseManagerBindingModule {}
