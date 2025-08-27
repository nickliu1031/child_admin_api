import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { KidsCaseBaseService } from './kids-case-base.service';
import { AccountService } from '../account/account.service';
import { HospitalOrganService } from '../hospitalorgan/hospital-organ.service'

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
  async deleteCaseData(@Body() body: { CaseID: string }): Promise<boolean> {
    const { CaseID } = body;
    return await this.kidsCaseBaseService.deleteCaseData(CaseID);
  }

  @Post('getDocjobList')
  async getDocjobList(@Body() body: { birthDay: string }): Promise<any[]> {
    const { birthDay } = body;
    return await this.kidsCaseBaseService.getDocjobList(birthDay);
  }
  //#endregion

  //#region 訪視表
  // @Post('getVisitForm')
  // async getVisitForm(@Body() searchParams: any): Promise<any[]> {
  //   const data = await this.kidsCaseBaseService.getVisitForm(searchParams);
  //   return data
  // }

  @Post('getVisitQuestion')
  async getVisitQuestion(@Body() searchParams: any): Promise<any> {
    const data = await this.kidsCaseBaseService.getVisitQuestion(searchParams);
    return data
  }

  @Post('getVisitList')
  async getVisitList(@Body() searchParams: any): Promise<any[]> {
    const data = await this.kidsCaseBaseService.getVisitList(searchParams);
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
  async deleteVisitForm(@Body() body: { CaseID: string; VisitID: string }): Promise<boolean> {
    const { CaseID, VisitID } = body;
    return await this.kidsCaseBaseService.deleteVisitForm(CaseID, VisitID);
  }
  //#endregion

  //#region 個案通報轉介單
  @Post('getReferralForm')
  async getReferralForm(@Body() searchParams: any): Promise<any[]> {
    const data = await this.kidsCaseBaseService.getReferralForm(searchParams);
    return data
  }

  @Post('updateReferralForm')
  async updateReferralForm(@Body() dataList: any): Promise<boolean> {
    const result = await this.kidsCaseBaseService.updateReferralForm(dataList);
    return result
  }

  @Post('getReferralList')
  async getReferralList(@Body() searchParams: any): Promise<any[]> {
    const data = await this.kidsCaseBaseService.getReferralList(searchParams);
    return data
  }

  @Post('deleteReferralForm')
  async deleteReferralForm(@Body() body: { CaseID: string; ReferralID: string }): Promise<boolean> {
    const { CaseID, ReferralID } = body;
    return await this.kidsCaseBaseService.deleteReferralForm(CaseID, ReferralID);
  }
  //#endregion

  //#region 訪視表
  @Post('getMgmtForm')
  async getMgmtForm(@Body() searchParams: any): Promise<any[]> {
    const data = await this.kidsCaseBaseService.getMgmtForm(searchParams);
    return data
  }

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
  async deleteMgmtForm(@Body() body: { CaseID: string; MgmtID: string }): Promise<boolean> {
    const { CaseID, MgmtID } = body;
    return await this.kidsCaseBaseService.deleteMgmtForm(CaseID, MgmtID);
  }
  //#endregion

  //#region 健康檢查記錄表
  @Post('getHealthList')
  async getHealthList(@Body() searchParams: any): Promise<any[]> {
    const data = await this.kidsCaseBaseService.getHealthList(searchParams);
    return data
  }
  //#endregion
}
