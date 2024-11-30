import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HospitalOrgan } from './hospital-organ.entity';
import { HospitalDoctor } from './HospitalDoctor.entity';

@Injectable()
export class HospitalOrganService {
  constructor(
    @InjectRepository(HospitalOrgan)
    private hospitalOrganRepository: Repository<HospitalOrgan>,

    @InjectRepository(HospitalDoctor)
    private HospitalDoctorRepository: Repository<HospitalDoctor>,
  ) {}

  // 取得所有 HospitalOrgan
  async findAll(): Promise<HospitalOrgan[]> {
    return this.hospitalOrganRepository.find();
  }

  // 根據 OrganAreaCode 查找 HospitalOrgan
  async findByAreaCode(areaCode: string): Promise<HospitalOrgan[]> {
    return this.hospitalOrganRepository.find({
      where: { OrganAreaCode: areaCode },
    });
  }

  async data_get_host_list(data_import: any): Promise<any[]> {
    const cityCode = data_import.cityCode;
    const areaCode = data_import.areaCode;

    return this.hospitalOrganRepository.find({
      where: { OrganCityCode: cityCode, OrganAreaCode: areaCode },
    });
  }

  async data_get_host_doc(data_import: any): Promise<any[]> {
    const hosp_code = data_import.hosp_code;

    return this.HospitalDoctorRepository.find({
      where: { OrganCode: hosp_code },
    });
  }
}
