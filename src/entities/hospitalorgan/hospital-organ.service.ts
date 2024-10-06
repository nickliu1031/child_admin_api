import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HospitalOrgan } from './hospital-organ.entity';

@Injectable()
export class HospitalOrganService {
  constructor(
    @InjectRepository(HospitalOrgan)
    private hospitalOrganRepository: Repository<HospitalOrgan>,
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
}
