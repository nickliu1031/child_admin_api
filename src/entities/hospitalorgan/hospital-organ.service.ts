import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HospitalOrgan } from './hospital-organ.entity';
import { HospitalDoctor } from './HospitalDoctor.entity';
import { Account } from '../account/account.entity';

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
    const areaCode = data_import.areaCode || undefined;
    const roleCode = data_import.roleCode ?? '2';

    return this.hospitalOrganRepository.find({
      where: { OrganCityCode: cityCode, OrganAreaCode: areaCode, OrganRole: roleCode },
    });
  }

  async data_get_host_doc(data_import: any): Promise<any[]> {
    const hosp_code = data_import.hosp_code;

    const result = await this.HospitalDoctorRepository
        .createQueryBuilder('hospitalDoctor')
        .leftJoinAndSelect('ACCOUNT', 'account', 'account.USERNAME = hospitalDoctor.account')
        .select([
            'hospitalDoctor.account as account',
            'hospitalDoctor.doctorName as doctorName', 
            'hospitalDoctor.HospitalDoctorId as HospitalDoctorId',
            'hospitalDoctor.oldId as oldId', 
            'hospitalDoctor.OrganCode as OrganCode', 
            'account.EMAIL as email'  
        ])
        .where('hospitalDoctor.OrganCode = :hosp_code', { hosp_code })
        .getRawMany();    
    return result;
  }
}
