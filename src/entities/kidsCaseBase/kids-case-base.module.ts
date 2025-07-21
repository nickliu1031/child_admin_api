import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KidsCaseBaseService } from './kids-case-base.service';
import { KidsCaseBaseController } from './kids-case-base.controller';
import { KidsCaseBase } from './kids-case-base.entity';
import { DoctorJobRules } from './doctorJobRules.entity';

@Module({
  imports: [TypeOrmModule.forFeature([KidsCaseBase, DoctorJobRules])],
  controllers: [KidsCaseBaseController],
  providers: [KidsCaseBaseService],
})
export class KidsCaseBaseModule {}
