import { Controller, Post, Body, HttpException, HttpStatus, Res } from '@nestjs/common';
import { KidsCaseBaseService } from './kids-case-base.service';
import { AccountService } from '../account/account.service';
import { HospitalOrganService } from '../hospitalorgan/hospital-organ.service'
import { Response } from 'express';

@Controller('kids-case-base')
export class KidsCaseBaseController {
  constructor(
    private readonly kidsCaseBaseService: KidsCaseBaseService,
    private readonly accountService: AccountService,
    private readonly hospitalOrganService: HospitalOrganService
  ) { }

  //#region 幼兒個案
  @Post('checkCaseReceived')
  async checkCaseReceived(@Body() searchParams: any) {
    const result = await this.kidsCaseBaseService.checkCaseReceived(searchParams);
    return result;
  }

  @Post('searchCaseData')
  async searchCaseData(@Body() searchParams: any) {
    try {
      // 醫師 OwnerID 查詢
      if (searchParams.doctorname) {
        let searchResult: any = await this.accountService.searchby({ c_name: searchParams.doctorname });
        if (!Array.isArray(searchResult) || searchResult.length === 0) {
          searchResult = await this.accountService.searchby({ username: searchParams.doctorname });
        }
        if (Array.isArray(searchResult) && searchResult.length > 0) {
          searchParams.OwnerID = searchResult.map((item: any) => item.account_id);
        } else {
          // 查不到 doctorname，直接回傳空陣列
          return [];
        }
      }

      // 院所 MID 查詢
      if (searchParams.hospname) {
        let searchResult: any = await this.hospitalOrganService.search_by({ OrganName: searchParams.hospname });
        if (!Array.isArray(searchResult) || searchResult.length === 0) {
          searchResult = await this.hospitalOrganService.search_by({ OrganCode: searchParams.hospname });
        }
        if (Array.isArray(searchResult) && searchResult.length > 0) {
          searchParams.MID = searchResult.map((item: any) => item.OrganSno);
        } else {
          // 查不到 hospname，直接回傳空陣列
          return [];
        }
      }

      const result = await this.kidsCaseBaseService.searchCaseData(searchParams);
      return result || [];

    } catch (error) {
      console.error('查詢案件資料失敗:', error);
      return [];  // 發生錯誤時回傳空陣列
    }
  }

  @Post('getCaseInfo')
  async getCaseInfo(@Body() body: { CaseID: string }) {
    const { CaseID } = body;
    try {
      const result = await this.kidsCaseBaseService.getCaseInfo(CaseID);
      return result;

    } catch (error) {
      console.error('查詢案件資料失敗:', error);
      return '';  // 發生錯誤時回傳空陣列
    }
  }

  @Post('updateCaseInfo')
  async updateCaseInfo(@Body() dataList: any[]): Promise<{ message: string }> {
    const result = await this.kidsCaseBaseService.updateCaseInfo(dataList);
    return { message: result };
  }

  @Post('updateChildInfo')
  async updateChildInfo(@Body() dataList: any[]): Promise<{ message: string }> {
    const result = await this.kidsCaseBaseService.updateChildInfo(dataList);
    return { message: result };
  }

  @Post('deleteCaseData')
  async deleteCaseData(@Body() data): Promise<any> {
    return await this.kidsCaseBaseService.deleteCaseData(data);
  }

  @Post('getDocjobList')
  async getDocjobList(@Body() body: { birthDay: string }): Promise<any[]> {
    const { birthDay } = body;
    return await this.kidsCaseBaseService.getDocjobList(birthDay);
  }

  @Post('generateAgreementPdf')
  async generateAgreementPdf(
    @Body() formData: any,
    @Res() res: Response, // 這裡用完整控制模式
  ) {
    const pdfBuffer = await this.kidsCaseBaseService.generateAgreementPdf(formData);

    // 把檔名 URL encode
    const fileName = encodeURIComponent('家長同意書.pdf');

    res.setHeader('Content-Type', 'application/pdf');
    // 注意 filename* 是 RFC5987，用於非 ASCII 檔名
    res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${fileName}`);
    res.status(HttpStatus.OK).end(pdfBuffer);
  }
  //#endregion

  //#region 訪視表
  @Post('getVisitList')
  async getVisitList(@Body() searchParams: any): Promise<any[]> {
    const data = await this.kidsCaseBaseService.getVisitList(searchParams);
    return data
  }

  @Post('getVisitQuestion')
  async getVisitQuestion(@Body() searchParams: any): Promise<any> {
    const data = await this.kidsCaseBaseService.getVisitQuestion(searchParams);
    return data
  }

  @Post('getVisitAnswer')
  async getVisitAnswer(@Body() searchParams: any): Promise<any> {
    const data = await this.kidsCaseBaseService.getVisitAnswer(searchParams);
    return data
  }

  @Post('updateVisitForm')
  async updateVisitForm(@Body() data): Promise<any> {
    const isSuccess = await this.kidsCaseBaseService.updateVisitForm(data);
    if (!isSuccess) {
      throw new HttpException('儲存失敗', HttpStatus.INTERNAL_SERVER_ERROR);
    }
    return { success: true };
  }

  @Post('deleteVisitForm')
  async deleteVisitForm(@Body() data): Promise<any> {
    return await this.kidsCaseBaseService.deleteVisitForm(data);
  }
  //#endregion

  //#region 個案通報轉介單
  @Post('getReferralList')
  async getReferralList(@Body() searchParams: any): Promise<any[]> {
    const data = await this.kidsCaseBaseService.getReferralList(searchParams);
    return data
  }

  @Post('updateReferralForm')
  async updateReferralForm(@Body() dataList: any): Promise<boolean> {
    const result = await this.kidsCaseBaseService.updateReferralForm(dataList);
    return result
  }

  @Post('deleteReferralForm')
  async deleteReferralForm(@Body() data): Promise<any> {
    return await this.kidsCaseBaseService.deleteReferralForm(data);
  }
  //#endregion

  //#region 個案管理紀錄單
  @Post('getMgmtList')
  async getMgmtList(@Body() searchParams: any): Promise<any[]> {
    const data = await this.kidsCaseBaseService.getMgmtList(searchParams);
    return data
  }

  @Post('updateMgmtForm')
  async updateMgmtForm(@Body() dataList: any): Promise<boolean> {
    const result = await this.kidsCaseBaseService.updateMgmtForm(dataList);
    return result
  }

  @Post('deleteMgmtForm')
  async deleteMgmtForm(@Body() data): Promise<any> {
    return await this.kidsCaseBaseService.deleteMgmtForm(data);
  }
  //#endregion

  //#region 健康檢查記錄表
  @Post('getHealthAnswer')
  async getHealthAnswer(@Body() searchParams: any): Promise<any> {
    const data = await this.kidsCaseBaseService.getHealthAnswer(searchParams);
    return data
  }

  @Post('getHealthQuestion')
  async getHealthQuestion(@Body() searchParams: any): Promise<any> {
    const data = await this.kidsCaseBaseService.getHealthQuestion(searchParams);
    return data
  }
  //#endregion
}
