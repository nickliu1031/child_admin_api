import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HospitalOrgan } from './hospital-organ.entity';
import { HospitalDoctor } from './HospitalDoctor.entity';
import { HospitalCaseManager } from '../CaseManagerBinding/HospitalCaseManager.entity';
import { HospitalOrganService } from './hospital-organ.service';
import { HospitalOrganController } from './hospital-organ.controller';
import { CityArea } from '../cityarea/cityarea.entity';
import { CityAreaService } from '../cityarea/cityarea.service';
import { ApiAccessModule } from '../ApiAccess/ApiAccess.module';

@Module({
  imports: [TypeOrmModule.forFeature([
    HospitalOrgan,
    HospitalDoctor,
    HospitalCaseManager,
    CityArea
  ]),
    ApiAccessModule
  ],
  providers: [HospitalOrganService, CityAreaService],
  controllers: [HospitalOrganController],
  exports: [
    CityAreaService,
    TypeOrmModule,
    HospitalOrganService
  ],
})
export class HospitalOrganModule { }

export { HospitalOrgan };
