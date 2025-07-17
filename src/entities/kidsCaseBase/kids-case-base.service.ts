import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { KidsCaseBase } from './kids-case-base.entity';
import * as dayjs from 'dayjs';
import * as fs from 'fs';
import * as path from 'path';


@Injectable()
export class KidsCaseBaseService {
  private readonly filePath: string;
  private readonly visitTemplatePath: string;
  constructor(
    @InjectRepository(KidsCaseBase)
    private kidsCaseBaseRepository: Repository<KidsCaseBase>
  ) {
    this.filePath = path.join(__dirname, '../../testdata/cases.json');
    this.visitTemplatePath = path.join(__dirname, '../../testdata/visit_template.json');
  }

  async updateCaseInfo(dataList: any[]): Promise<string> {
    let caseList: any[] = [];

    // 讀取現有資料
    if (fs.existsSync(this.filePath)) {
      const fileData = fs.readFileSync(this.filePath, 'utf8');
      caseList = JSON.parse(fileData);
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


  // async updateCaseInfo(dataList: any[]): Promise<string> {
  //   let caseList: any[] = [];

  //   // 讀取現有資料
  //   if (fs.existsSync(this.filePath)) {
  //     const fileData = fs.readFileSync(this.filePath, 'utf8');
  //     caseList = JSON.parse(fileData);
  //   }

  //   for (const data of dataList) {
  //     // 先找 ChildIdno 一樣的
  //     const childIdnoIndex = caseList.findIndex(item => item.ChildIdno === data.ChildIdno);

  //     if (childIdnoIndex !== -1) {
  //       // ChildIdno 一樣，直接蓋掉
  //       caseList[childIdnoIndex] = { ...caseList[childIdnoIndex], ...data };
  //     } else {
  //       // ChildIdno 不同，檢查 KidsName 是否一樣
  //       const kidsNameIndex = caseList.findIndex(item => item.KidsName === data.KidsName);
  //       if (kidsNameIndex === -1) {
  //         // KidsName 也不同，直接新增
  //         caseList.push(data);
  //       } else {
  //         // KidsName 一樣但 ChildIdno 不同，也新增
  //         caseList.push(data);
  //       }
  //     }
  //   }

  //   // 寫回檔案
  //   fs.writeFileSync(this.filePath, JSON.stringify(caseList, null, 2), 'utf8');

  //   return '更新成功';
  // }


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
    const appStart = searchParams.application_sdate ? dayjs(searchParams.application_sdate).startOf('day') : null;
    const appEnd = searchParams.application_edate ? dayjs(searchParams.application_edate).endOf('day') : null;
    const inputIdno = searchParams.ChildIdno ?? null;
    const inputCaseID = searchParams.CaseID ?? null;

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
    // const isEmptySearch =
    //   !inputCaseID && !inputBirthDay && !appStart && !appEnd && (!inputIdno || inputIdno.trim() === '');

    // if (isEmptySearch) {
    //   return caseList;
    // }

    // ✅ 否則進行篩選比對
    const matchedCases = caseList.filter((caseItem: any) => {
      // CaseID比對
      if (inputCaseID && caseItem.CaseID !== inputCaseID) {
        return false;
      }

      // 身分證比對
      if (inputIdno && caseItem.ChildIdno !== inputIdno) {
        return false;
      }

      // 出生日期比對
      if (inputBirthDay) {
        const caseBirthDay = dayjs(caseItem.BirthDay).format('YYYY-MM-DD');
        if (caseBirthDay !== inputBirthDay) {
          return false;
        }
      }

      // getCaseDate 區間比對
      if (appStart && appEnd) {
        const caseDate = dayjs(caseItem.getCaseDate);
        if (
          !caseDate.isValid() ||
          caseDate.isBefore(appStart) ||
          caseDate.isAfter(appEnd)
        ) {
          return false;
        }
      }

      return true;
    });

    return matchedCases;
  }

  async getVisitList(searchParams: any): Promise<any[]> {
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
}
