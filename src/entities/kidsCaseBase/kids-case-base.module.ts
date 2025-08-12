import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KidsCaseBaseService } from './kids-case-base.service';
import { KidsCaseBaseController } from './kids-case-base.controller';
import { KidsCaseBase } from './kids-case-base.entity';
import { DoctorJobRules } from './doctorJobRules.entity';
import { FormsHead } from '../old_db/entity/formshead.entity';
import { ModuleImage } from '../Module_Image/Module_Image.entity'

@Module({
  imports: [TypeOrmModule.forFeature(
    [
      KidsCaseBase, 
      DoctorJobRules, 
      FormsHead,
      ModuleImage
    ])],
  controllers: [KidsCaseBaseController],
  providers: [KidsCaseBaseService],
})
export class KidsCaseBaseModule {}
