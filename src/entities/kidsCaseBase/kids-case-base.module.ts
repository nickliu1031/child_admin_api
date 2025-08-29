import { Childs } from '../childs/childs.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KidsCaseBaseService } from './kids-case-base.service';
import { KidsCaseBaseController } from './kids-case-base.controller';
import { KidsCaseBase } from './kids-case-base.entity';
import { DoctorJobRules } from './doctorJobRules.entity';
import { FormsHead } from '../old_db/entity/formshead.entity';
import { ModuleImage } from '../Module_Image/Module_Image.entity'
import { ModuleFile } from '../Module_File/Module_File.entiry'
import { AccountModule } from '../account/account.module'
import { HospitalOrganModule } from '../hospitalorgan/hospital-organ.module'

@Module({
  imports: [TypeOrmModule.forFeature(
    [
      KidsCaseBase, 
      DoctorJobRules, 
      FormsHead,
      ModuleImage,
      ModuleFile,
      Childs
    ]),
    AccountModule,
    HospitalOrganModule
  ],    
  controllers: [KidsCaseBaseController],
  providers: [KidsCaseBaseService],
})
export class KidsCaseBaseModule {}
