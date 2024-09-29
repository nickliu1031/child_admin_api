
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HospitalOrgan } from './hospital-organ.entity';
import { HospitalOrganService } from './hospital-organ.service';
import { HospitalOrganController } from './hospital-organ.controller';

@Module({
  imports: [TypeOrmModule.forFeature([HospitalOrgan])],
  providers: [HospitalOrganService],
  controllers: [HospitalOrganController],
})
export class HospitalOrganModule {}
