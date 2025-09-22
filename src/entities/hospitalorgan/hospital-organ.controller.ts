import { Controller, Post, Body, BadRequestException, InternalServerErrorException, UseGuards } from '@nestjs/common';
import { HospitalOrganService } from './hospital-organ.service';
import { HospitalOrgan } from './hospital-organ.entity';
import { HospitalDoctor } from './HospitalDoctor.entity';
import { ApiAccessGuard } from '../ApiAccess/api-access.guard';

@Controller('hospitalorgan')
export class HospitalOrganController {
  constructor(private readonly hospitalOrganService: HospitalOrganService) { }

  @Post('byareacode')
  async getByAreaCode(
    @Body('areaCode') areaCode: string,
  ): Promise<HospitalOrgan[]> {
    return this.hospitalOrganService.findByAreaCode(areaCode);
  }

  @Post('host_list')
  async get_host_list(
    @Body() body: { cityCode: string; areaCode: string; roleCode: string },
  ): Promise<any[]> {
    const data_import = {
      cityCode: body.cityCode,
      areaCode: body.areaCode,
      roleCode: body.roleCode,
    };
    return this.hospitalOrganService.data_get_host_list(data_import);
  }

  @UseGuards(ApiAccessGuard)
  @Post('search_by')
  async search_by(@Body() searchParams: any) {
    return this.hospitalOrganService.search_by(searchParams);
  }

  @Post('get_organcode_by_organname')
  async get_organcode_by_organname(@Body() searchParams: any) {
    return this.hospitalOrganService.get_organcode_by_organname(searchParams);
  }

  @Post('get_organname_by_organcode')
  async get_organname_by_organcode(@Body() searchParams: any) {
    return this.hospitalOrganService.get_organname_by_organcode(searchParams);
  }

  @Post('host_doc')
  async get_host_doc(
    @Body('hosp_code') hosp_code: string,
  ): Promise<any[]> {
    const data_import = { hosp_code };
    return this.hospitalOrganService.data_get_host_doc(data_import);
  }

  @UseGuards(ApiAccessGuard)
  @Post('getDoctorByAccount')
  async searchForCaseManager(@Body('account') account: string): Promise<HospitalDoctor> {
    return this.hospitalOrganService.getDoctorByAccount(account);
  }

  @UseGuards(ApiAccessGuard)
  @Post('submit')
  async onSubmit(@Body() data: any): Promise<{ OrganCode: string }> {
    try {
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
