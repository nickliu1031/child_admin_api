import { Controller, Get, Query } from '@nestjs/common';
import { HospitalOrganService } from './hospital-organ.service';
import { HospitalOrgan } from './hospital-organ.entity';

@Controller('hospitalorgan')
export class HospitalOrganController {
  constructor(private readonly hospitalOrganService: HospitalOrganService) {}

  // 取得所有 HospitalOrgan
  @Get()
  async getAll(): Promise<HospitalOrgan[]> {
    return this.hospitalOrganService.findAll();
  }

  // 根據 OrganAreaCode 查找 HospitalOrgan
  @Get('byareacode')
  async getByAreaCode(
    @Query('areaCode') areaCode: string,
  ): Promise<HospitalOrgan[]> {
    return this.hospitalOrganService.findByAreaCode(areaCode);
  }
}
