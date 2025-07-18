import { Controller, Post, Body } from '@nestjs/common';
// import { Controller } from '@nestjs/common';
import { KidsCaseBaseService } from './kids-case-base.service';
// import { KidsCaseBase } from './kids-case-base.entity';

@Controller('kids-case-base')
export class KidsCaseBaseController {
  constructor(private readonly kidsCaseBaseService: KidsCaseBaseService) { }

  // 幼兒個案
  @Post('checkCaseReceived')
  async checkCaseReceived(@Body() searchParams: any): Promise<boolean> {
    const result = await this.kidsCaseBaseService.checkCaseReceived(searchParams);
    return result;
  }

  @Post('updateCaseInfo')
  async updateCaseInfo(@Body() dataList: any[]): Promise<{ message: string }> {
    const result = await this.kidsCaseBaseService.updateCaseInfo(dataList);
    return { message: result };
  }

  @Post('searchCaseData')
  async searchCaseData(@Body() searchParams: any): Promise<boolean> {
    return this.kidsCaseBaseService.searchCaseData(searchParams);
  }

  // 訪視表
  @Post('getVisitForm')
  async getVisitForm(@Body() searchParams: any): Promise<any[]> {
    const data = await this.kidsCaseBaseService.getVisitForm(searchParams);
    return data
  }

  @Post('getVisitList')
  async getVisitList(@Body() searchParams: any): Promise<any[]> {
    const data = await this.kidsCaseBaseService.getVisitList(searchParams);
    return data
  }

  @Post('updateVisitForm')
  async updateVisitForm(@Body() dataList: any): Promise<boolean> {
    const result = await this.kidsCaseBaseService.updateVisitForm(dataList);
    return result
  }

  @Post('deleteVisitForm')
  async deleteVisitForm(@Body() body: { CaseID: string; VisitID: string }): Promise<boolean> {
    const { CaseID, VisitID } = body;
    return await this.kidsCaseBaseService.deleteVisitForm(CaseID, VisitID);
  }

}
