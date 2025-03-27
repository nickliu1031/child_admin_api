import { Controller, Get, Query, Post, Body, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { HospitalOrganService } from './hospital-organ.service';
import { HospitalOrgan } from './hospital-organ.entity';

@Controller('hospitalorgan')
export class HospitalOrganController {
  constructor(private readonly hospitalOrganService: HospitalOrganService) { }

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

  @Get('host_list')
  async get_host_list(
    @Query('cityCode') cityCode: string,
    @Query('areaCode') areaCode: string,
    @Query('roleCode') roleCode: string,
  ): Promise<any[]> {
    const data_import = { cityCode: cityCode, areaCode: areaCode, roleCode: roleCode };
    return this.hospitalOrganService.data_get_host_list(data_import);
  }

  @Post('search_by')
  async search_by(@Body() searchParams: any) {
    return this.hospitalOrganService.search_by(searchParams);
  }

  @Get('host_doc')
  async get_host_doc(
    @Query('hosp_code') hosp_code: string,
  ): Promise<any[]> {
    const data_import = { hosp_code: hosp_code };
    return this.hospitalOrganService.data_get_host_doc(data_import);
  }

  @Post('submit')
  async onSubmit(@Body() data: any): Promise<{ OrganCode: string }> {
    try {
      // 檢查必填欄位
      const requiredFields = [
        'OrganCode',
        'ContactName',
        'OrganName',
        'ContactJobTitle',
        'OrganShortName',
        'OrganContactTel',
        'OrganTel',
        'ContactEmail',
        'OrganContactEmail',
        'OrganLevel',
        'OrganCityCode',
        'OrganAreaCode',
        'OrganAddress',
        'OrganStatus'
      ];

      for (const field of requiredFields) {
        if (!data[field]) {
          throw new BadRequestException(`缺少必填欄位: ${field}`);
        }
      }

      // 呼叫服務並確保異步操作正確執行
      await this.hospitalOrganService.saveHospitalOrganData(data);

      // 修正點: 確保回傳 OrganCode
      return { OrganCode: data.OrganCode };

    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      } else {
        console.error('錯誤詳情:', error);
        throw new InternalServerErrorException('提交資料失敗，請稍後重試');
      }
    }
  }

  @Post('changeStatus')
  async onChangeStatus(@Body() data: any): Promise<{ OrganCode: string }> {
    try {
      // 呼叫服務並確保異步操作正確執行
      await this.hospitalOrganService.changeHospitalOrganStatus(data);

      // 修正點: 確保回傳 OrganCode
      return { OrganCode: data.OrganCode };

    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      } else {
        console.error('錯誤詳情:', error);
        throw new InternalServerErrorException('提交資料失敗，請稍後重試');
      }
    }
  }
}
