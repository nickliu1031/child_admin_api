import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HospitalOrgan } from './hospital-organ.entity';
import { HospitalDoctor } from './HospitalDoctor.entity';
import { HospitalOrganService } from './hospital-organ.service';
import { HospitalOrganController } from './hospital-organ.controller';
import { CityArea } from '../cityarea/cityarea.entity';
import { OrganLevel } from '../OrganLevel/OrganLevel.entity';

@Module({
  imports: [TypeOrmModule.forFeature([
    HospitalOrgan, 
    HospitalDoctor,
    CityArea,
    OrganLevel,
  ])],
  providers: [HospitalOrganService],
  controllers: [HospitalOrganController],
})
export class HospitalOrganModule {}

export { HospitalOrgan };
