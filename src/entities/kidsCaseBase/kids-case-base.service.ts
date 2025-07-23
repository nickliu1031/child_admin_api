import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { KidsCaseBase } from './kids-case-base.entity';
import { DoctorJobRules } from './doctorJobRules.entity';
import * as dayjs from 'dayjs';
import * as fs from 'fs';
import * as path from 'path';


@Injectable()
export class KidsCaseBaseService {
  private readonly filePath: string;
  private readonly visitTemplatePath: string;
  private readonly visitformPath: string;
  private readonly referralTemplatePath: string;
  private readonly referralFormPath: string;
  private readonly mgmtTemplatePath: string;
  private readonly mgmtFormPath: string;

  constructor(
    @InjectRepository(KidsCaseBase)
    private kidsCaseBaseRepository: Repository<KidsCaseBase>,
    @InjectRepository(DoctorJobRules)
    private doctorJobRulesRepository: Repository<DoctorJobRules>
  ) {
    this.filePath = path.join(__dirname, '../../testdata/cases.json');
    this.visitTemplatePath = path.join(__dirname, '../../testdata/visit_template.json');
    this.visitformPath = path.join(__dirname, '../../testdata/visit_form.json');
    this.referralTemplatePath = path.join(__dirname, '../../testdata/referral_template.json');
    this.referralFormPath = path.join(__dirname, '../../testdata/referral_form.json');
    this.mgmtTemplatePath = path.join(__dirname, '../../testdata/mgmt_template.json');
    this.mgmtFormPath = path.join(__dirname, '../../testdata/mgmt_form.json');
  }

  //#region 幼兒個案
  async updateCaseInfo(dataList: any[]): Promise<string> {
    let caseList: any[] = [];

    // 讀取現有資料
    if (fs.existsSync(this.filePath)) {
      const fileData = fs.readFileSync(this.filePath, 'utf8');

      if (fileData.trim().length > 0) {
        caseList = JSON.parse(fileData);
      } else {
        caseList = []; // 空檔案初始化為空陣列
      }
    }


    // 🔍 先取得目前所有已存在的 CaseID 最大值
    const existingIds = caseList
      .map(item => parseInt(item.CaseID)) // 轉成數字
      .filter(id => !isNaN(id));          // 過濾非數字

    let maxCaseId = existingIds.length > 0 ? Math.max(...existingIds) : 0;

    for (const data of dataList) {
      // 先找 ChildIdno 一樣的
      const childIdnoIndex = caseList.findIndex(item => item.ChildIdno === data.ChildIdno);

      if (childIdnoIndex !== -1) {
        // ChildIdno 一樣，直接蓋掉
        caseList[childIdnoIndex] = { ...caseList[childIdnoIndex], ...data };
      } else {
        // 新增資料 → 產生新 CaseID（字串）
        maxCaseId++;
        const newData = { ...data, CaseID: String(maxCaseId) };
        caseList.push(newData);
      }
    }

    // 寫回檔案
    fs.writeFileSync(this.filePath, JSON.stringify(caseList, null, 2), 'utf8');

    return '更新成功';
  }

  async checkCaseReceived(searchParams: {
    noChildIdno: boolean;
    childIdno: string;
    birthDay: string
  }): Promise<boolean> {
    // 使用 this.filePath，而不是硬編碼路徑
    if (!fs.existsSync(this.filePath)) {
      return false;
    }

    const fileData = fs.readFileSync(this.filePath, 'utf8');
    const caseList = JSON.parse(fileData);
    const inputBirthDay = dayjs(searchParams.birthDay).format('YYYY-MM-DD');

    const found = caseList.some((caseItem: any) => {
      const caseBirthDay = dayjs(caseItem.BirthDay).format('YYYY-MM-DD');

      return (
        caseItem.noChildIdno === searchParams.noChildIdno &&
        caseItem.ChildIdno === searchParams.childIdno &&
        caseBirthDay === inputBirthDay
      );
    });

    return found;
  }

  async searchCaseData(searchParams: any): Promise<any> {
    if (!fs.existsSync(this.filePath)) {
      return false;
    }

    const fileData = fs.readFileSync(this.filePath, 'utf8');
    const caseList = JSON.parse(fileData);

    const inputBirthDay = searchParams.BirthDay ? dayjs(searchParams.BirthDay).format('YYYY-MM-DD') : null;
    const getCaseStart = searchParams.getCase_sdate ? dayjs(searchParams.getCase_sdate).startOf('day') : null;
    const getCaseEnd = searchParams.getCase_edate ? dayjs(searchParams.getCase_edate).endOf('day') : null;
    const inputIdno = searchParams.ChildIdno ?? null;
    const inputCaseID = searchParams.CaseID ?? null;
    const inputAccount = searchParams.AcceptDocAccount ?? null;
    const inputHospCode = searchParams.AcceptHostpCityCode ?? null;
    const inputHospCity = searchParams.AcceptHospCode ?? null;
    let inputCaseType = searchParams.CaseType ?? null;
    if (Array.isArray(inputCaseType) && inputCaseType.length === 0) {
      inputCaseType = null;
    }

    // ✅ 全部條件都空值時，直接回傳所有資料
    const isEmptySearch = Object.values(searchParams).every(value => {
      if (Array.isArray(value)) {
        return value.length === 0;
      }
      return value === null || value === undefined || value === '';
    });

    if (isEmptySearch) {
      return caseList;
    }

    // ✅ 否則進行篩選比對
    const matchedCases = caseList.filter((caseItem: any) => {
      // AcceptDocAccount 比對
      if (inputAccount && caseItem.AcceptDocAccount !== inputAccount) {
        return false;
      }

      // AcceptHostpCityCode 比對
      if (inputHospCode && caseItem.AcceptHostpCityCode !== inputHospCode) {
        return false;
      }

      // AcceptHospCode 比對
      if (inputHospCity && caseItem.AcceptHospCode !== inputHospCity) {
        return false;
      }

      // CaseID比對
      if (inputCaseID && caseItem.CaseID !== inputCaseID) {
        return false;
      }

      // 身分證比對
      if (inputIdno && caseItem.ChildIdno !== inputIdno) {
        return false;
      }

      // 收案類型
      if (inputCaseType) {
        if (Array.isArray(inputCaseType)) {
          if (!inputCaseType.includes(caseItem.CaseType)) {
            return false;
          }
        } else {
          if (caseItem.CaseType !== inputCaseType) {
            return false;
          }
        }
      }

      // 出生日期比對
      if (inputBirthDay) {
        const caseBirthDay = dayjs(caseItem.BirthDay).format('YYYY-MM-DD');
        if (caseBirthDay !== inputBirthDay) {
          return false;
        }
      }

      // getCaseDate 區間比對
      const caseDate = dayjs(caseItem.getCaseDate);
      if (getCaseStart && getCaseEnd) {
        if (
          !caseDate.isValid() ||
          caseDate.isBefore(getCaseStart) ||
          caseDate.isAfter(getCaseEnd)
        ) {
          return false;
        }
      } else if (getCaseStart) {
        if (!caseDate.isValid() || caseDate.isBefore(getCaseStart)) {
          return false;
        }
      } else if (getCaseEnd) {
        if (!caseDate.isValid() || caseDate.isAfter(getCaseEnd)) {
          return false;
        }
      }

      return true;
    });

    return matchedCases;
  }

  async deleteCaseData(CaseID: string): Promise<boolean> {
    try {
      const deleteByCaseID = (filePath: string): void => {
        if (!fs.existsSync(filePath)) return;

        const content = fs.readFileSync(filePath, 'utf8');
        if (!content.trim()) return;

        const list = JSON.parse(content);
        const newList = list.filter((item: any) => item.CaseID !== CaseID);
        fs.writeFileSync(filePath, JSON.stringify(newList, null, 2), 'utf8');
      };

      // 刪除三個檔案中對應 CaseID 的資料
      deleteByCaseID(this.filePath);
      deleteByCaseID(this.visitformPath);
      deleteByCaseID(this.referralFormPath);

      return true;
    } catch (err) {
      console.error('❌ 刪除資料失敗:', err);
      return false;
    }
  }

  async getDocjobList(birthDay: string): Promise<any[]> {
    const rules = await this.doctorJobRulesRepository.find();
    const birth = dayjs(birthDay);
    const today = dayjs();

    const diffY = today.diff(birth, 'year');
    const diffM = today.diff(birth.add(diffY, 'year'), 'month');
    const diffD = today.diff(birth.add(diffY, 'year').add(diffM, 'month'), 'day');

    return rules
      .filter(rule => {
        const minOk =
          diffY > rule.MinYear ||
          (diffY === rule.MinYear && diffM > rule.MinMonth) ||
          (diffY === rule.MinYear && diffM === rule.MinMonth && diffD >= rule.MinDay);

        const maxOk =
          diffY < rule.MaxYear ||
          (diffY === rule.MaxYear && diffM < rule.MaxMonth) ||
          (diffY === rule.MaxYear && diffM === rule.MaxMonth && diffD < rule.MaxDay);

        return minOk && maxOk;
      })
      .map(rule => ({
        type: rule.Type,
        task: rule.Task,
        range: rule.AgeRange
      }));
  }


  //#endregion

  //#region 訪視表
  async getVisitForm(searchParams: any): Promise<any[]> {
    if (!fs.existsSync(this.visitTemplatePath)) {
      return [];
    }

    const fileData = fs.readFileSync(this.visitTemplatePath, 'utf8');
    const caseList = JSON.parse(fileData);

    if (searchParams.mode === 'add') {
      return Array.isArray(caseList) ? caseList : [caseList];
    }
    return Array.isArray(caseList) ? caseList : [caseList];
  }

  async getVisitList(searchParams: any): Promise<any[]> {
    if (!fs.existsSync(this.visitformPath)) {
      return [];
    }

    const fileData = fs.readFileSync(this.visitformPath, 'utf8');
    const caseList = JSON.parse(fileData);

    if (!searchParams.CaseID) {
      return [];
    }

    // 找出符合 CaseID 的資料
    const matched = caseList.filter((item: any) => item.CaseID === searchParams.CaseID);
    return matched;
  }

  async updateVisitForm(dataList: any[]): Promise<boolean> {
    let caseList: any[] = [];

    // 讀取現有資料
    if (fs.existsSync(this.visitformPath)) {
      const fileData = fs.readFileSync(this.visitformPath, 'utf8');

      if (fileData.trim().length > 0) {
        caseList = JSON.parse(fileData);
      } else {
        caseList = []; // 空檔案初始化為空陣列
      }
    }

    // 🔍 取得目前所有 VisitID 的最大值
    const allVisitIds = caseList
      .flatMap(item => item.visitForm || [])
      .map(v => parseInt(v?.VisitID))
      .filter(id => !isNaN(id));
    let maxVisitId = allVisitIds.length > 0 ? Math.max(...allVisitIds) : 0;

    for (const data of dataList) {
      const caseIndex = caseList.findIndex(item => item.CaseID === data.CaseID);
      const visitIdFromClient = data.VisitID ?? null;

      const newVisitData: any = {
        VisitID: '',
        VisitTitle: data.VisitTitle ?? '',
        VisitDate: data.VisitDate ? dayjs(data.VisitDate).format('YYYY-MM-DD') : '',
        VisitDistance: data.VisitDistance ?? '',
        note: data.note ?? '',
        templateId: data.templateId,
        title: data.title,
        questions: data.questions,
        remarkInfo: data.remarkInfo,
        check_items: data.check_items
      };

      if (caseIndex !== -1) {
        // 該個案存在
        if (!Array.isArray(caseList[caseIndex].visitForm)) {
          caseList[caseIndex].visitForm = [];
        }

        const visitIndex = caseList[caseIndex].visitForm.findIndex(v => v.VisitID === visitIdFromClient);

        if (visitIdFromClient && visitIndex !== -1) {
          // 編輯 → 沿用原本的 VisitID
          newVisitData.VisitID = visitIdFromClient;
          caseList[caseIndex].visitForm[visitIndex] = newVisitData;
        } else {
          // 新增 → 產生新的 VisitID
          newVisitData.VisitID = String(++maxVisitId);
          caseList[caseIndex].visitForm.push(newVisitData);
        }
      } else {
        // 新個案 → 新增 Case 與訪視
        newVisitData.VisitID = String(++maxVisitId); // 修正：新個案也要給 VisitID
        const newEntry = {
          CaseID: data.CaseID,
          ChildIdno: data.ChildIdno ?? '',
          KidsName: data.KidsName ?? '',
          BirthDay: data.BirthDay ?? '',
          visitForm: [newVisitData]
        };
        caseList.push(newEntry);
      }
    }

    // 寫入檔案
    fs.writeFileSync(this.visitformPath, JSON.stringify(caseList, null, 2), 'utf8');
    return true;
  }

  async deleteVisitForm(CaseID: string, VisitID: string): Promise<boolean> {
    let caseList: any[] = [];

    // 讀取現有資料
    if (fs.existsSync(this.visitformPath)) {
      const fileData = fs.readFileSync(this.visitformPath, 'utf8');
      caseList = fileData.trim().length > 0 ? JSON.parse(fileData) : [];
    }

    // 找出對應個案
    const caseIndex = caseList.findIndex(item => item.CaseID === CaseID);
    if (caseIndex === -1) {
      console.warn(`找不到 CaseID: ${CaseID}`);
      return false;
    }

    // 若該個案沒有訪視表單，直接返回
    const visitFormArray = caseList[caseIndex].visitForm;
    if (!Array.isArray(visitFormArray)) {
      console.warn(`CaseID: ${CaseID} 沒有 visitForm`);
      return false;
    }

    // 找出指定 VisitID 的索引
    const visitIndex = visitFormArray.findIndex(v => v.VisitID === VisitID);
    if (visitIndex === -1) {
      console.warn(`找不到 VisitID: ${VisitID} 對應於 CaseID: ${CaseID}`);
      return false;
    }

    // 執行刪除
    visitFormArray.splice(visitIndex, 1);

    // 如果該個案已無任何 visitForm，可視情況是否也要從 caseList 中移除整筆
    if (visitFormArray.length === 0) {
      caseList.splice(caseIndex, 1);
    }

    // 寫回檔案
    fs.writeFileSync(this.visitformPath, JSON.stringify(caseList, null, 2), 'utf8');

    console.log(`✅ 成功刪除 CaseID: ${CaseID} 中的 VisitID: ${VisitID}`);
    return true;
  }
  //#endregion

  //#region 個案通報轉介單
  async getReferralForm(searchParams: any): Promise<any[]> {
    if (!fs.existsSync(this.referralTemplatePath)) {
      return [];
    }

    const fileData = fs.readFileSync(this.referralTemplatePath, 'utf8');
    const caseList = JSON.parse(fileData);

    if (searchParams.mode === 'add') {
      return Array.isArray(caseList) ? caseList : [caseList];
    }
    return Array.isArray(caseList) ? caseList : [caseList];
  }

  async getReferralList(searchParams: any): Promise<any[]> {
    if (!fs.existsSync(this.referralFormPath)) {
      return [];
    }

    const fileData = fs.readFileSync(this.referralFormPath, 'utf8');
    const caseList = JSON.parse(fileData);

    if (!searchParams.CaseID) {
      return [];
    }

    // 找出符合 CaseID 的資料
    const matched = caseList.filter((item: any) => item.CaseID === searchParams.CaseID);
    return matched;
  }

  async updateReferralForm(dataList: any[]): Promise<boolean> {
    let caseList: any[] = [];

    // 讀取現有資料
    if (fs.existsSync(this.referralFormPath)) {
      const fileData = fs.readFileSync(this.referralFormPath, 'utf8');

      if (fileData.trim().length > 0) {
        caseList = JSON.parse(fileData);
      } else {
        caseList = [];
      }
    }

    // 🔍 取得目前所有 ReferralID 的最大值
    const allReferralIds = caseList
      .flatMap(item => item.referralForm || [])
      .map(r => parseInt(r?.ReferralID))
      .filter(id => !isNaN(id));
    let maxReferralId = allReferralIds.length > 0 ? Math.max(...allReferralIds) : 0;

    for (const data of dataList) {
      const caseIndex = caseList.findIndex(item => item.CaseID === data.CaseID);
      const referralIdFromClient = data.ReferralID ?? null;

      const newReferralData: any = {
        ReferralID: '',
        templateId: data.templateId,
        title: data.title,
        referral_items: data.referral_items ?? [],
        note: data.note ?? '',
      };

      if (caseIndex !== -1) {
        // 該個案存在
        if (!Array.isArray(caseList[caseIndex].referralForm)) {
          caseList[caseIndex].referralForm = [];
        }

        const referralIndex = caseList[caseIndex].referralForm.findIndex(r => r.ReferralID === referralIdFromClient);

        if (referralIdFromClient && referralIndex !== -1) {
          // 編輯 → 沿用原本的 ReferralID
          newReferralData.ReferralID = referralIdFromClient;
          caseList[caseIndex].referralForm[referralIndex] = newReferralData;
        } else {
          // 新增 → 產生新的 ReferralID
          newReferralData.ReferralID = String(++maxReferralId);
          caseList[caseIndex].referralForm.push(newReferralData);
        }
      } else {
        // 新個案 → 新增 Case 與轉介單
        newReferralData.ReferralID = String(++maxReferralId);
        const newEntry = {
          CaseID: data.CaseID,
          referralForm: [newReferralData]
        };
        caseList.push(newEntry);
      }
    }

    // 寫入檔案
    fs.writeFileSync(this.referralFormPath, JSON.stringify(caseList, null, 2), 'utf8');
    return true;
  }

  async deleteReferralForm(CaseID: string, ReferralID: string): Promise<boolean> {
    let caseList: any[] = [];

    // 讀取現有資料
    if (fs.existsSync(this.referralFormPath)) {
      const fileData = fs.readFileSync(this.referralFormPath, 'utf8');
      caseList = fileData.trim().length > 0 ? JSON.parse(fileData) : [];
    }

    // 找出對應個案
    const caseIndex = caseList.findIndex(item => item.CaseID === CaseID);
    if (caseIndex === -1) {
      console.warn(`找不到 CaseID: ${CaseID}`);
      return false;
    }

    // 若該個案沒有訪視表單，直接返回
    const referralFormArray = caseList[caseIndex].referralForm;
    if (!Array.isArray(referralFormArray)) {
      console.warn(`CaseID: ${CaseID} 沒有 referralForm`);
      return false;
    }

    // 找出指定 ReferralID 的索引
    const referralIndex = referralFormArray.findIndex(v => v.ReferralID === ReferralID);
    if (referralIndex === -1) {
      console.warn(`找不到 ReferralID: ${ReferralID} 對應於 CaseID: ${CaseID}`);
      return false;
    }

    // 執行刪除
    referralFormArray.splice(referralIndex, 1);

    // 如果該個案已無任何 visitForm，可視情況是否也要從 caseList 中移除整筆
    if (referralFormArray.length === 0) {
      caseList.splice(caseIndex, 1);
    }

    // 寫回檔案
    fs.writeFileSync(this.referralFormPath, JSON.stringify(caseList, null, 2), 'utf8');

    return true;
  }
  //#endregion

  //#region 個案管理紀錄表
  async getMgmtForm(searchParams: any): Promise<any[]> {
    if (!fs.existsSync(this.mgmtTemplatePath)) {
      return [];
    }

    const fileData = fs.readFileSync(this.mgmtTemplatePath, 'utf8');
    const caseList = JSON.parse(fileData);

    if (searchParams.mode === 'add') {
      return Array.isArray(caseList) ? caseList : [caseList];
    }
    return Array.isArray(caseList) ? caseList : [caseList];
  }

  async getMgmtList(searchParams: any): Promise<any[]> {
    if (!fs.existsSync(this.mgmtFormPath)) {
      return [];
    }

    const fileData = fs.readFileSync(this.mgmtFormPath, 'utf8');
    const caseList = JSON.parse(fileData);

    if (!searchParams.CaseID) {
      return [];
    }

    // 找出符合 CaseID 的資料
    const matched = caseList.filter((item: any) => item.CaseID === searchParams.CaseID);
    return matched;
  }

  async updateMgmtForm(dataList: any[]): Promise<boolean> {
    let caseList: any[] = [];

    // 讀取現有資料
    if (fs.existsSync(this.mgmtFormPath)) {
      const fileData = fs.readFileSync(this.mgmtFormPath, 'utf8');
      caseList = fileData.trim() ? JSON.parse(fileData) : [];
    }

    // 取得目前所有 MgmtID 最大值
    const allMgmtIds = caseList
      .flatMap(item => item.mgmt_form || [])
      .map(v => parseInt(v?.MgmtID))
      .filter(id => !isNaN(id));
    let maxMgmtId = allMgmtIds.length > 0 ? Math.max(...allMgmtIds) : 0;

    for (const data of dataList) {
      const caseIndex = caseList.findIndex(item => item.CaseID === data.CaseID);
      const mgmtIdFromClient = data.MgmtID ?? null;

      const newMgmtData: any = {
        MgmtID: '',
        templateId: data.templateId,
        title: data.title,
        mgmt_items: data.mgmt_items
      };

      if (caseIndex !== -1) {
        // 該個案存在
        if (!Array.isArray(caseList[caseIndex].mgmt_form)) {
          caseList[caseIndex].mgmt_form = [];
        }

        const mgmtIndex = caseList[caseIndex].mgmt_form.findIndex(v => v.MgmtID === mgmtIdFromClient);

        if (mgmtIdFromClient && mgmtIndex !== -1) {
          // 編輯 → 沿用原本的 MgmtID
          newMgmtData.MgmtID = mgmtIdFromClient;
          caseList[caseIndex].mgmt_form[mgmtIndex] = newMgmtData;
        } else {
          // 新增 → 產生新的 MgmtID
          newMgmtData.MgmtID = String(++maxMgmtId);
          caseList[caseIndex].mgmt_form.push(newMgmtData);
        }
      } else {
        // 新個案 → 新增 Case 與管理紀錄
        newMgmtData.MgmtID = String(++maxMgmtId);
        const newEntry = {
          CaseID: data.CaseID,
          mgmt_form: [newMgmtData]
        };
        caseList.push(newEntry);
      }
    }

    // 寫入檔案
    fs.writeFileSync(this.mgmtFormPath, JSON.stringify(caseList, null, 2), 'utf8');
    return true;
  }

  async deleteMgmtForm(CaseID: string, MgmtID: string): Promise<boolean> {
    let caseList: any[] = [];

    // 讀取現有資料
    if (fs.existsSync(this.mgmtFormPath)) {
      const fileData = fs.readFileSync(this.mgmtFormPath, 'utf8');
      caseList = fileData.trim().length > 0 ? JSON.parse(fileData) : [];
    }

    // 找出對應個案
    const caseIndex = caseList.findIndex(item => item.CaseID === CaseID);
    if (caseIndex === -1) {
      console.warn(`找不到 CaseID: ${CaseID}`);
      return false;
    }

    // 若該個案沒有訪視表單，直接返回
    const FormArray = caseList[caseIndex].mgmt_form;
    if (!Array.isArray(FormArray)) {
      console.warn(`CaseID: ${CaseID} 沒有 mgmt_form`);
      return false;
    }

    // 找出指定 MgmtID 的索引
    const mgmtIndex = FormArray.findIndex(v => v.MgmtID === MgmtID);
    if (mgmtIndex === -1) {
      console.warn(`找不到 MgmtID: ${MgmtID} 對應於 CaseID: ${CaseID}`);
      return false;
    }

    // 執行刪除
    FormArray.splice(mgmtIndex, 1);

    // 如果該個案已無任何 mgmt_form，可視情況是否也要從 caseList 中移除整筆
    if (FormArray.length === 0) {
      caseList.splice(caseIndex, 1);
    }

    // 寫回檔案
    fs.writeFileSync(this.mgmtFormPath, JSON.stringify(caseList, null, 2), 'utf8');

    console.log(`✅ 成功刪除 CaseID: ${CaseID} 中的 MgmtID: ${MgmtID}`);
    return true;
  }
  //#endregion
}
