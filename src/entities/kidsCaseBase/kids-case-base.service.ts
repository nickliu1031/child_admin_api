import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { KidsCaseBase } from './kids-case-base.entity';
import { DoctorJobRules } from './doctorJobRules.entity';
import { FormsHead } from '../old_db/entity/formshead.entity';
import { ModuleFile } from '../Module_File/Module_File.entiry';
import { ModuleImage } from '../Module_Image/Module_Image.entity';
import { Childs } from '../childs/childs.entity';
import { ChildQuestion } from '../ChildQuestion/ChildQuestion.entity';
import { HomeCare } from '../HomeCare/HomeCare.entity';
import { QuestionMatch } from '../QuestionMatch/QuestionMatch.entity';
import { Referral } from '../referral/referral.entity';
import { ChildCareRecords } from '../ChildCareRecords/ChildCareRecords.entity';
import { PreventiveHealthCare } from '../PreventiveHealthCare/PreventiveHealthCare.entity'
import { T_ReferralData } from '../T_ReferralData/T_ReferralData.entity';
import { T_CHMSSDATA } from '../T_CHMSSDATA/T_CHMSSDATA.entity'
import { ApplyJoinContactService } from '../applyjoincontact/apply-join-contact.service'
import * as dayjs from 'dayjs';

// import { PDFDocument } from 'pdf-lib';
// import fontkit from '@pdf-lib/fontkit';
import * as fontkit from '@pdf-lib/fontkit';
import * as fs from 'fs';
import * as path from 'path';
import {
  PDFDocument,
  PDFTextField,
  // PDFRadioGroup,
  // PDFCheckBox,
  // PDFButton
} from 'pdf-lib';

interface AgreementFormData {
  // 文字欄位（若缺值後端直接填空字串）
  Doctor?: string;
  OrganName?: string;
  OrganTel?: string;
  KidsName?: string;
  ChildIdno?: string;
  ChildSex?: string;
  Year?: string | number;
  Month?: string | number;
  Day?: string | number;
  ContactName?: string;
  ContactIdno?: string;
  ContactTel?: string;
  FatherName?: string;
  FatherIdno?: string;
  MotherName?: string;
  MotherIdno?: string;
  Address?: string;
  FDirections?: string;
  MDirections?: string;
  RelationOther1?: string;
  RelationOther2?: string;
  getCaseDate?: string;

  // Radio
  parity?: string;       // export value 例如 '1' | '2'
  parity_num?: string;   // '1' | '2' | '3'
  Relation?: string;     // 視 PDF 設定，假設 '1'~'6'

  // Checkbox（'1' 勾選）
  isFDataSource1?: string;
  isFDataSource2?: string;
  isMDataSource1?: string;
  isMDataSource2?: string;

  // 允許額外鍵
  [k: string]: any;
}

interface GenerateAgreementOptions {
  flatten?: boolean;   // 預設 true
  debugLog?: boolean;  // 顯示欄位與填寫過程
}

@Injectable()
export class KidsCaseBaseService {
  constructor(
    @InjectRepository(KidsCaseBase)
    private kidsCaseBaseRepository: Repository<KidsCaseBase>,
    @InjectRepository(DoctorJobRules)
    private doctorJobRulesRepository: Repository<DoctorJobRules>,
    @InjectRepository(FormsHead)
    private formsHeadRepository: Repository<FormsHead>,
    @InjectRepository(ModuleFile)
    private moduleFileRepository: Repository<ModuleFile>,
    @InjectRepository(ModuleImage)
    private moduleImageRepository: Repository<ModuleImage>,
    @InjectRepository(Childs)
    private childsRepository: Repository<Childs>,
    @InjectRepository(ChildQuestion)
    private childQuestionRepository: Repository<ChildQuestion>,
    @InjectRepository(HomeCare)
    private homeCareRepository: Repository<HomeCare>,
    @InjectRepository(QuestionMatch)
    private questionMatchRepository: Repository<QuestionMatch>,
    @InjectRepository(Referral)
    private referralRepository: Repository<Referral>,
    @InjectRepository(ChildCareRecords)
    private childCareRecordsRepository: Repository<ChildCareRecords>,
    @InjectRepository(PreventiveHealthCare)
    private preventiveHealthCareRepository: Repository<PreventiveHealthCare>,
    @InjectRepository(T_ReferralData)
    private t_ReferralDataRepository: Repository<T_ReferralData>,
    @InjectRepository(T_CHMSSDATA)
    private t_CHMSSDATARepository: Repository<T_CHMSSDATA>,

    private readonly applyJoinContactService: ApplyJoinContactService,
  ) { }

  //#region 幼兒個案
  async updateCaseInfo(dataList: any[]): Promise<string> {

    // 使用批次操作來處理多筆資料
    for (const data of dataList) {
      // 確保每筆資料的完整性
      if (Array.isArray(data.Types_Sub)) {
        data.Types_Sub = data.Types_Sub.join(',');
      }

      // 檢查是否已有此記錄
      let existingRecord: any;
      let itemId: string;

      // 過濾掉不存在的欄位
      const entitykids = this.kidsCaseBaseRepository.metadata.columns.map(col => col.propertyName);
      const cleanCaseData = Object.keys(data)
        .filter(key => entitykids.includes(key))
        .reduce((obj, key) => {
          obj[key] = data[key];
          return obj;
        }, {});

      if (data.CaseID) {
        existingRecord = await this.kidsCaseBaseRepository.findOne({ where: { ID: data.CaseID } });
      } else {
        existingRecord = '';
      }

      if (existingRecord) {
        // 資料[變更]
        await this.kidsCaseBaseRepository.update(existingRecord.ID, cleanCaseData);
        itemId = existingRecord.ID;
      } else {
        // 資料[新增]
        const newRecord = await this.kidsCaseBaseRepository.save(data);
        itemId = newRecord.ID;
      }

      // 更新 Child 資料
      if (itemId) {
        // 過濾掉不存在的欄位
        const entityChild = this.childsRepository.metadata.columns.map(col => col.propertyName);
        const cleanChildData: any = Object.keys(data)
          .filter(key => entityChild.includes(key))
          .reduce((obj, key) => {
            obj[key] = data[key];
            return obj;
          }, {} as any);

        // 這裡再把 ID 刪掉（如果存在）
        delete cleanChildData.ID;

        // 查詢 Child 是否已存在
        const childsinfo = await this.childsRepository.findOne({ where: { PrincipalID: itemId } });

        if (childsinfo) {
          // 資料[變更]
          await this.childsRepository.update(childsinfo.ID, cleanChildData);
        } else {
          // 資料[新增]
          cleanChildData.PrincipalID = itemId;
          cleanChildData.CreateDate = new Date();
          await this.childsRepository.save(cleanChildData);
        }
      }

      // 舊通知函刪除
      if (data.oldRefFileID) {
        const ResponseImage = await this.moduleImageRepository.findOneBy({ ID: data.oldRefFileID });
        if (ResponseImage) {
          await this.moduleImageRepository.delete({ ID: data.oldRefFileID });
        }

        const ResponseFile = await this.moduleFileRepository.findOneBy({ ID: data.oldRefFileID });
        if (ResponseFile) {
          await this.moduleFileRepository.delete({ ID: data.oldRefFileID });
        }
      }

      // 舊簽名檔刪除
      if (data.oldSigFileID) {
        const Response = await this.moduleImageRepository.findOneBy({ ID: data.oldSigFileID });
        if (Response) {
          await this.moduleImageRepository.delete({ ID: data.oldSigFileID });
        }
      }

      // 判斷是否有 ReferralFile，並根據副檔名存入 Module_File 或 Module_Image
      if (data.RefFileName) {
        // const fileExtension = extname(data.RefFileName).toLowerCase();
        const fileExtension = path.extname(data.RefFileName).toLowerCase();

        if (['.png', '.jpg', '.jpeg', '.gif', '.bmp'].includes(fileExtension)) {
          // 圖片檔案存入 Module_Image
          const imageRecord = this.moduleImageRepository.create({
            ItemID: itemId, // 帶入正確的 ItemID
            ImageDescription: data.RefDescription,
            ImageName: data.RefFileName,
            WebControlID: data.WebControlID,
            CreateDate: new Date(),
            Sort: data.RefSort
          });
          await this.moduleImageRepository.save(imageRecord);
        }

        if (['.pdf'].includes(fileExtension)) {
          // PDF 檔案存入 Module_File
          const fileRecord = this.moduleFileRepository.create({
            ItemID: itemId, // 帶入正確的 ItemID
            FileDescription: data.RefDescription,
            FileName: data.RefFileName,
            WebControlID: data.WebControlID,
            CreateDate: new Date(),
            Sort: data.RefSort
          });
          await this.moduleFileRepository.save(fileRecord);
        }
      }

      if (data.SigFileName) {
        const fileExtension = path.extname(data.SigFileName).toLowerCase();

        if (['.png'].includes(fileExtension)) {
          // 圖片檔案存入 Module_Image
          const imageRecord = this.moduleImageRepository.create({
            ItemID: itemId,
            ImageDescription: data.SigDescription,
            ImageName: data.SigFileName,
            WebControlID: data.WebControlID,
            CreateDate: new Date(),
            Sort: data.SigSort
          });
          await this.moduleImageRepository.save(imageRecord);
        }
      }

      // 收案後變更狀態
      if (data.mode === 'accept') {
        await this.applyJoinContactService.AcceptStatusChange(data.Sno, data.CaseAcceptListId)
      }

    }

    return '更新成功';
  }

  async updateChildInfo(dataList: any[]): Promise<string> {
    // 使用批次操作來處理多筆資料
    for (const data of dataList) {

      const childsinfo = await this.childsRepository.findOne({ where: { ID: data.ChildID }, });

      // 過濾掉不存在的欄位
      const entitychild = this.childsRepository.metadata.columns.map(col => col.propertyName);
      const cleanChildData = Object.keys(data)
        .filter(key => entitychild.includes(key))
        .reduce((obj, key) => {
          obj[key] = data[key];
          return obj;
        }, {});

      if (childsinfo) {
        // 資料[變更]
        await this.childsRepository.update(childsinfo.ID, cleanChildData);
      }
    }
    return '更新成功';
  }

  async deleteCaseData(data: any): Promise<boolean> {
    const CaseID = data.CaseID;
    const ModifyUserID = data.ModifyUserID;
    const ModifyDate = data.ModifyDate;
    const ModifyUserName = data.ModifyUserName;

    try {
      // 只有有 ID 才能刪除
      if (!CaseID) {
        return false;
      }

      // 先查詢資料是否存在
      const Caseinfo = await this.kidsCaseBaseRepository.findOne({ where: { ID: CaseID } });

      if (!Caseinfo) {
        return false;
      }

      // 執行軟刪除
      const CaseDeleteRes = await this.kidsCaseBaseRepository.update(
        { ID: CaseID },
        {
          IsDel: true,
          ModifyUserID: ModifyUserID,
          ModifyDate: ModifyDate,
          ModifyUserName: ModifyUserName
        }
      );

      // 判斷是否真的有資料被更新
      if (!CaseDeleteRes || !CaseDeleteRes.affected || CaseDeleteRes.affected === 0) {
        return false;
      }

      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      // 有任何例外都回傳 false
      return false;
    }
  }

  async searchCaseData(searchParams: any) {
    const query = this.formsHeadRepository
      .createQueryBuilder('formshead')
      .leftJoin(
        'HospitalOrgan',
        'hosporgan',
        'hosporgan.OrganSno = formshead.MID',
      )
      .leftJoin(
        'ACCOUNT',
        'account',
        'account.ACCOUNT_ID = formshead.OwnerID',
      )
      .leftJoin(
        'Childs',
        'child',
        'child.PrincipalID = formshead.ID',
      )
      .leftJoin(
        'CODE_DTL',
        'review',
        'formshead.Review = review.CODE_NO AND review.CODE_ID = :codeId',
        {
          codeId: 'REVIEW_STATUS',
        },
      )
      .leftJoin(
        'CityArea',
        'city',
        'city.AreaCode = hosporgan.OrganCityCode',
      )
      .select([
        'formshead.ID AS CaseID ',
        'formshead.Types AS CaseType ',
        'formshead.Name AS KidsName ',
        'formshead.BirthDay AS BirthDay ',
        'formshead.NoId AS noChildIdno ',
        'formshead.ScCode AS ChildIdno ',
        'formshead.MID AS MID ',
        'formshead.Review AS Review ',
        'formshead.ReviewChk1 AS ReviewChk1 ',
        'formshead.ReviewChk2 AS ReviewChk2 ',
        'formshead.ReviewChkOther AS ReviewChkOther ',
        'formshead.ReviewChkOtherText AS ReviewChkOtherText ',
        'formshead.ReviewChk2OtherText AS ReviewChk2OtherText ',
        'formshead.GetCaseDate AS GetCaseDate ',

        'city.AreaName AS AcceptHospsCity',
        'hosporgan.OrganName AS AcceptHospsName ',
        'account.C_NAME AS AcceptDocName ',

        'formshead.OwnerID AS OwnerID ',

        'child.ID AS ChildID',
        'child.CaseEndDate AS CaseEndDate',

        'review.CODE_DTL_DESC AS reviewStatusDesc'
      ])
      .andWhere('formshead.IsDel = 0') //排除已刪除資料
      .andWhere('formshead.IsTemp = 0') //排除暫存個案
      .orderBy('GetCaseDate', 'DESC');

    const today = new Date().toISOString().slice(0, 10);

    // 醫療院所的縣市
    if (searchParams.City) {
      query.andWhere('formshead.City = :City', {
        City: searchParams.City,
      });
    }

    // 醫療院所
    if (searchParams.MID !== undefined && searchParams.MID !== null) {
      if (Array.isArray(searchParams.MID) && searchParams.MID.length > 0) {
        // 多筆 MID 用 IN
        query.andWhere('formshead.MID IN (:...MID)', {
          MID: searchParams.MID,
        });
      } else {
        // 單筆 MID 用 =
        query.andWhere('formshead.MID = :MID', {
          MID: searchParams.MID,
        });
      }
    }

    // 醫師
    if (searchParams.OwnerID !== undefined && searchParams.OwnerID !== null) {
      if (Array.isArray(searchParams.OwnerID) && searchParams.OwnerID.length > 0) {
        // 多筆 OwnerID 用 IN
        query.andWhere('formshead.OwnerID IN (:...OwnerID)', {
          OwnerID: searchParams.OwnerID,
        });
      } else {
        // 單筆 OwnerID 用 =
        query.andWhere('formshead.OwnerID = :OwnerID', {
          OwnerID: searchParams.OwnerID,
        });
      }
    }

    // 幼兒出生日期
    if (searchParams.BirthDay) {
      const birthDateOnly = dayjs(searchParams.BirthDay).format('YYYY-MM-DD');

      query.andWhere('CAST(formshead.BirthDay AS DATE) = :BirthDay', {
        BirthDay: birthDateOnly,
      });
    }

    // 搜尋父母親、監護人或幼兒的身分證字號
    if (searchParams.ChildIdno) {
      query.andWhere(
        '(formshead.MotherScCode = :ChildIdno OR ' +
        'formshead.FatherScCode = :ChildIdno OR ' +
        'formshead.GuardianScCode = :ChildIdno OR ' +
        'formshead.ScCode = :ChildIdno)',
        {
          ChildIdno: searchParams.ChildIdno,
        }
      );
    }

    // 個案狀態
    if (searchParams.closedStatus) {
      if (searchParams.closedStatus === '1') {
        query.andWhere('(child.CaseEndDate IS NULL OR child.CaseEndDate = \'\')');
      } else if (searchParams.closedStatus === '2') {
        query.andWhere('(child.CaseEndDate IS NOT NULL AND child.CaseEndDate != \'\')');
      }
    }

    // 審查狀態
    if (searchParams.reviewStatus) {
      query.andWhere('formshead.Review = :reviewStatus', {
        reviewStatus: searchParams.reviewStatus,
      });
    }

    // 年齡
    if (searchParams.age) {
      const threeYearsAgo = new Date();
      threeYearsAgo.setFullYear(threeYearsAgo.getFullYear() - 3);

      if (searchParams.age === '1') {
        // 查詢未滿3歲
        query.andWhere('formshead.BirthDay > :threeYearsAgo', { threeYearsAgo });
      } else if (searchParams.age === '2') {
        // 查詢已滿3歲
        query.andWhere('formshead.BirthDay <= :threeYearsAgo', { threeYearsAgo });
      }
    }

    // 收案日期區間查詢
    if (searchParams.GetCaseStart && searchParams.GetCaseEnd) {
      // 兩個都有值
      query.andWhere(`
        CAST(formshead.GetCaseDate AS DATE) >= CAST(DATEADD(HOUR, 8, :GetCaseStart) AS DATE) AND
        CAST(formshead.GetCaseDate AS DATE) <= CAST(DATEADD(HOUR, 8, :GetCaseEnd) AS DATE)`,
        {
          GetCaseStart: searchParams.GetCaseStart,
          GetCaseEnd: searchParams.GetCaseEnd
        }
      );
    } else if (!searchParams.GetCaseStart && searchParams.GetCaseEnd) {
      // 只有結束日期
      query.andWhere(`
        CAST(formshead.GetCaseDate AS DATE) <= CAST(DATEADD(HOUR, 8, :GetCaseEnd) AS DATE)`,
        {
          GetCaseEnd: searchParams.GetCaseEnd
        }
      );
    } else if (searchParams.GetCaseStart && !searchParams.GetCaseEnd) {
      // 只有開始日期，結束日期預設今天
      query.andWhere(`
        CAST(formshead.GetCaseDate AS DATE) >= CAST(DATEADD(HOUR, 8, :GetCaseStart) AS DATE) AND
        CAST(formshead.GetCaseDate AS DATE) <= CAST(DATEADD(HOUR, 8, :today) AS DATE)`,
        {
          GetCaseStart: searchParams.GetCaseStart,
          today: today
        }
      );
    }

    // 收案類型
    if (searchParams.CaseType) {
      query.andWhere('formshead.Types = :CaseType', {
        CaseType: searchParams.CaseType,
      });
    }

    // 收案狀態
    if (searchParams.ContactStatus) {
      if (searchParams.ContactStatus === '1') {
        query.andWhere('(formshead.GetCaseDate IS NULL OR formshead.GetCaseDate = \'\')'); //只查GetCaseDate空值跟NULL
      } else if (searchParams.ContactStatus === '2') {
        query.andWhere('(formshead.GetCaseDate IS NOT NULL AND formshead.GetCaseDate <> \'\')'); //只查GetCaseDate非空值跟NULL
      }
    }

    // 個案身分別
    if (searchParams.CaseType) {
      if (searchParams.CaseType === '1') {
        query.andWhere('formshead.Types = :CaseType', {
          CaseType: searchParams.CaseType,
        });
      } else {
        if (searchParams.CaseTypeRadio && searchParams.CaseTypeRadio.length > 0) {
          const arr = searchParams.CaseTypeRadio;
          const conditions = arr.map((v: any) => `',' + formshead.Types_Sub + ',' LIKE '%,${v},%'`).join(' OR ');
          query.andWhere(conditions);
        } else {
          query.andWhere('formshead.Types = :CaseType', {
            CaseType: searchParams.CaseType,
          });
        }
      }
    }

    // 幼兒無身分證
    if (searchParams.NoId) {
      query.andWhere('formshead.NoId = :NoId', {
        NoId: searchParams.NoId,
      });
    }

    // 1.追蹤管理事項(幼兒超過三歲未結案)
    if (searchParams.caseTracking === '1' || searchParams.caseTracking_b === '1') {
      query.andWhere(`
        DATEADD(YEAR, 3, formshead.BirthDay) < GETDATE() AND (child.CaseEndDate IS NULL OR child.CaseEndDate = '')
      `);
    }

    // 2.追蹤管理事項(收案滿月幼兒身分證仍為空白)
    if (searchParams.caseTracking === '2' || searchParams.caseTracking_b === '2') {
      query.andWhere(`
        DATEADD(MONTH, 1, formshead.GetCaseDate) < GETDATE() AND formshead.NoId = 1
      `);
    }

    // 3.追蹤管理事項(指定收案未滿三歲退出計畫)
    if (searchParams.caseTracking_b === '3') {
      query.andWhere(`
        DATEADD(YEAR, 3, formshead.BirthDay) > child.CaseEndDate AND child.CaseEndReason = '2'
      `);
    }

    // 3.追蹤管理事項(收案滿3個月尚未新增紀錄(個案管理紀錄))
    if (searchParams.caseTracking === '3') {
      query.andWhere(`
        formshead.GetCaseDate <= DATEADD(MONTH, -3, GETDATE())  -- 收案日超過三個月
        AND NOT EXISTS (
          SELECT 1 FROM ChildCareRecords ccr
          WHERE ccr.FormsHeadID = formshead.ID
          AND ccr.IsDel = 0
        )
      `);
    }

    // 4.追蹤管理事項(距離上次紀錄已超過3個月(個案管理紀錄))
    if (searchParams.caseTracking === '4') {
      query.andWhere(`
        (
          SELECT MAX(ccr.ManagementDate)
          FROM ChildCareRecords ccr
          WHERE ccr.FormsHeadID = formshead.ID
          AND ccr.IsDel = 0
        ) <= DATEADD(MONTH, -3, GETDATE())
      `);
    }

    // 5.追蹤管理事項(年齡已滿6個月尚未轉介(牙齒塗氟))
    if (searchParams.caseTracking === '5') {
      query.andWhere(`
        formshead.BirthDay <= DATEADD(MONTH, -6, GETDATE())
        AND NOT EXISTS (
          SELECT 1 FROM Referral r
          WHERE r.PrincipalID = formshead.ID 
          AND r.ToothExcuteDate IS NOT NULL 
          AND r.IsDel = 0
        )
      `);
    }

    // 6.追蹤管理事項(距離上次轉介已滿6個月(牙齒塗氟))
    if (searchParams.caseTracking === '6') {
      query.andWhere(`
        (
          SELECT MAX(r.ToothExcuteDate)
          FROM Referral r
          WHERE r.PrincipalID = formshead.ID 
          AND r.IsDel = 0
        ) <= DATEADD(MONTH, -6, GETDATE())
      `);
    }

    // 7.追蹤管理事項(預防保健於兩周後將逾期個案)
    if (searchParams.caseTracking === '7') {
      query.andWhere(`
        (
          (
            -- 第1次 0~2個月
            DATEDIFF(month, formshead.BirthDay, GETDATE()) >= 0
            AND DATEDIFF(month, formshead.BirthDay, GETDATE()) < 2
            AND DATEDIFF(day, GETDATE(), DATEADD(month, 2, formshead.BirthDay)) <= 14
            AND DATEDIFF(day, GETDATE(), DATEADD(month, 2, formshead.BirthDay)) > 0
          )
          OR (
            -- 第2次 2~4個月
            DATEDIFF(month, formshead.BirthDay, GETDATE()) >= 2
            AND DATEDIFF(month, formshead.BirthDay, GETDATE()) < 4
            AND DATEDIFF(day, GETDATE(), DATEADD(month, 4, formshead.BirthDay)) <= 14
            AND DATEDIFF(day, GETDATE(), DATEADD(month, 4, formshead.BirthDay)) > 0
          )
          OR (
            -- 第3次 4~10個月
            DATEDIFF(month, formshead.BirthDay, GETDATE()) >= 4
            AND DATEDIFF(month, formshead.BirthDay, GETDATE()) < 10
            AND DATEDIFF(day, GETDATE(), DATEADD(month, 10, formshead.BirthDay)) <= 14
            AND DATEDIFF(day, GETDATE(), DATEADD(month, 10, formshead.BirthDay)) > 0
          )
          OR (
            -- 第4次 10個月~1.5歲
            DATEDIFF(month, formshead.BirthDay, GETDATE()) >= 10
            AND DATEDIFF(month, formshead.BirthDay, GETDATE()) < 18
            AND DATEDIFF(day, GETDATE(), DATEADD(month, 18, formshead.BirthDay)) <= 14
            AND DATEDIFF(day, GETDATE(), DATEADD(month, 18, formshead.BirthDay)) > 0
          )
          OR (
            -- 第5次 1.5~2歲
            DATEDIFF(month, formshead.BirthDay, GETDATE()) >= 18
            AND DATEDIFF(month, formshead.BirthDay, GETDATE()) < 24
            AND DATEDIFF(day, GETDATE(), DATEADD(month, 24, formshead.BirthDay)) <= 14
            AND DATEDIFF(day, GETDATE(), DATEADD(month, 24, formshead.BirthDay)) > 0
          )
          OR (
            -- 第6次 2~3歲
            DATEDIFF(month, formshead.BirthDay, GETDATE()) >= 24
            AND DATEDIFF(month, formshead.BirthDay, GETDATE()) < 36
            AND DATEDIFF(day, GETDATE(), DATEADD(month, 36, formshead.BirthDay)) <= 14
            AND DATEDIFF(day, GETDATE(), DATEADD(month, 36, formshead.BirthDay)) > 0
          )
        )
      `);
    }

    // 8.追蹤管理事項(審查不通過)
    if (searchParams.caseTracking === '8') {
      query.andWhere('formshead.Review = :reviewStatus', {
        reviewStatus: '3',
      });
    }

    // 9.追蹤管理事項(父母資料待候補)
    if (searchParams.caseTracking === '9') {
      query.andWhere(`
        formshead.noMotherIdno = 1 OR formshead.noFatherIdno = 1
      `);
    }

    const result = await query.getRawMany();
    return result;
  }

  async getCaseInfo(CaseID: string) {
    const casedata = await this.kidsCaseBaseRepository
      .createQueryBuilder('formshead')
      .leftJoin(
        'HospitalOrgan',
        'hosporgan',
        'hosporgan.OrganSno = formshead.MID',
      )
      .leftJoin(
        'ACCOUNT',
        'account',
        'account.ACCOUNT_ID = formshead.OwnerID',
      )
      .leftJoin(
        'Childs',
        'childs',
        'childs.PrincipalID = formshead.ID',
      )
      .select([
        'formshead.ID AS CaseID',
        'formshead.Name AS KidsName',
        'formshead.BirthDay AS BirthDay',
        'formshead.NoId AS noChildIdno',
        'formshead.ScCode AS ChildIdno',
        'formshead.Sex AS ChildSex',
        'formshead.MultipleBirths AS parity',
        'formshead.Fetus AS parity_num',
        'formshead.GetCaseDate AS getCaseDate',
        'formshead.ContactName AS ContactName',
        'formshead.GuardianScCode AS ContactIdno',
        'formshead.ContactTypes AS Relation',
        'formshead.ContactDirections AS RelationOther',
        'formshead.ContactTel AS ContactTel',
        'formshead.City AS LivingCityCode',
        'formshead.Country AS LivingAreaCode',
        'formshead.ZipCode AS LivingAdressZip',
        'formshead.Address AS LivingAdress',
        'formshead.isFDataSource AS isFDataSource',
        'formshead.noFatherIdno AS noFatherIdno',
        'formshead.FatherName AS FatherName',
        'formshead.FatherScCode AS FatherIdno',
        'formshead.FDirections AS FDirections',
        'formshead.isMDataSource AS isMDataSource',
        'formshead.noMotherIdno AS noMotherIdno',
        'formshead.MotherName AS MotherName',
        'formshead.MotherScCode AS MotherIdno',
        'formshead.MDirections AS MDirections',
        'formshead.TransMedicalInstitutionCode AS TransMedicalInstitutionCode',
        'formshead.TransDoctorName AS TransDoctorName',
        'formshead.Types AS CaseType',
        'formshead.Types_Sub AS CaseTypeRadio',
        'formshead.TypeSub6Group AS CaseSouce6Type',
        'formshead.Review AS Review',
        'formshead.ReviewChk1 AS ReviewChk1',
        'formshead.ReviewChk2 AS ReviewChk2',
        'formshead.ReviewChk2OtherText AS ReviewChk2OtherText',
        'formshead.ReviewChkOther AS ReviewChkOther',
        'formshead.ReviewChkOtherText AS ReviewChkOtherText',
        'formshead.CreateUserName AS CreateUserName',
        'formshead.CreateUserID AS CreateUserID',
        'formshead.CreateDate AS CreateDT',
        'formshead.ModifyUserName AS ModifyUserName',
        'formshead.ModifyUserID AS ModifyUserID',
        'formshead.ModifyDate AS ModifyDT',

        'childs.ID AS ChildID',
        'childs.CaseEndDate AS CaseEndDate',
        'childs.CaseEndReason AS CaseEndReason',
        'childs.CaseEndSummary AS CaseEndSummary',
        'childs.CaseSourceText3 AS CaseSourceText3',
        'childs.CaseSourceText4 AS CaseSourceText4',
        'childs.CaseSourceText6 AS CaseSourceText6',
        'childs.Summary AS Summary',

        'formshead.MID AS MID',
        'hosporgan.OrganName AS AcceptHospsName',

        'formshead.OwnerID AS OwnerID',
        'account.C_NAME AS AcceptDocName',
      ])
      .where('formshead.ID = :CaseID', { CaseID: CaseID })
      .andWhere('formshead.IsDel = 0') //排除已刪除資料
      // .andWhere('formshead.IsTemp = 0') //排除暫存個案

    const filedata = await this.moduleFileRepository
      .createQueryBuilder('moduleF')
      .select([
        'moduleF.ID AS FileID',
        'moduleF.FileDescription AS FileDescription',
        'moduleF.FileName AS FileName'
      ])
      .where('moduleF.ItemID = :CaseID', { CaseID: CaseID })

    const imagedata = await this.moduleImageRepository
      .createQueryBuilder('moduleI')
      .select([
        'moduleI.ID AS ImageID',
        'moduleI.ImageDescription AS ImageDescription',
        'moduleI.ImageName AS ImageName'
      ])
      .where('moduleI.ItemID = :CaseID', { CaseID: CaseID })

    const CaseResult = await casedata.getRawMany();
    const FileResult = await filedata.getRawMany();
    const ImageResult = await imagedata.getRawMany();

    const CaseInfo = { ...CaseResult[0] };

    if (CaseInfo.CaseTypeRadio) {
      CaseInfo.CaseTypeRadio = CaseInfo.CaseTypeRadio.split(',').map(String);
    }

    if (ImageResult && ImageResult.length > 0) {
      for (const item of ImageResult) {
        if (item.ImageDescription === '線上簽名') {
          CaseInfo.SignatureFileName = item.ImageName;
          CaseInfo.SignatureFileID = item.ImageID;
        } else if (item.ImageDescription === '通知函(新生兒轉介卡)') {
          CaseInfo.ReferralFileName = item.ImageName;
          CaseInfo.ReferralFileID = item.ImageID;
        }
      }
    }

    if (FileResult && FileResult.length > 0) {
      for (const item of FileResult) {
        if (item.FileDescription === '通知函(新生兒轉介卡)') {
          CaseInfo.ReferralFileName = item.FileName;
          CaseInfo.ReferralFileID = item.FileID;
        }
      }
    }

    return CaseInfo;
  }

  async checkCaseReceived(searchParams: any) {
    const Case = await this.formsHeadRepository.findOne({
      where: {
        ScCode: searchParams.childIdno,
        BirthDay: searchParams.birthDay,
        NoId: searchParams.noChildIdno
      }
    });

    let result: { message: string, received: boolean };
    if (Case) {
      if (Case.OwnerID === searchParams.doctorid) {
        result = {
          message: '已被醫師收案',
          received: true
        };
      } else {
        if (Case.MID === searchParams.unit_id) {
          result = {
            message: '被同院醫師收案',
            received: true
          };
        } else {
          result = {
            message: '被其他院所醫師收案',
            received: true
          };
        }
      }
    } else {
      result = {
        message: '尚未被醫師收案',
        received: false
      };
    }

    return result;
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

  async generateAgreementPdf(
    formData: AgreementFormData,
    options: GenerateAgreementOptions = {}
  ): Promise<string> {

    const {
      flatten = true,
      debugLog = false,
    } = options;

    // 模板與字型路徑
    const pdfPath = path.resolve(process.cwd(), './pdf_template/家長同意書_112_v1.pdf');
    const fontPath = path.resolve(process.cwd(), './pdf_template/kaiu.ttf');
    // const pdfPath = path.join(__dirname, '../../../pdf_template/家長同意書_112_v1.pdf');
    // const fontPath = path.join(__dirname, '../../../pdf_template/kaiu.ttf');

    // 讀取
    const pdfBytes = fs.readFileSync(pdfPath);
    const pdfDoc = await PDFDocument.load(pdfBytes);

    // 字型
    pdfDoc.registerFontkit(fontkit);
    const fontBytes = fs.readFileSync(fontPath);
    const customFont = await pdfDoc.embedFont(fontBytes);

    const form = pdfDoc.getForm();

    // 所有欄位（除錯用）
    if (debugLog) {
      const all = form.getFields();
      console.log('欄位總數 =', all.length);
      for (const f of all) {
        console.log(`${f.getName()} -> ${f.constructor.name}`);
      }
    }

    // 已知文字欄位（從你列出來的）
    const textFieldNames = [
      'Doctor', 'OrganName', 'OrganTel',
      'KidsName', 'ChildIdno', 'ChildSex',
      'Year', 'Month', 'Day',
      'ContactName', 'ContactIdno', 'ContactTel',
      'FatherName', 'FatherIdno',
      'MotherName', 'MotherIdno',
      'Address', 'FDirections', 'MDirections',
      'RelationOther1', 'RelationOther2',
      'getCaseDate'
    ];

    // 1) 填文字欄位
    for (const name of textFieldNames) {
      const value = formData[name as keyof AgreementFormData];
      try {
        const field = form.getField(name);
        if (field instanceof PDFTextField) {
          field.setText(
            value === undefined || value === null ? '' : String(value)
          );
          // 單獨更新外觀可省略，統一最後一次 update
        } else {
          if (debugLog) {
            console.warn(`[Text] 欄位 ${name} 型別不是 TextField：${field.constructor.name}`);
          }
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (e: any) {
        if (debugLog) {
          console.warn(`[Text] 找不到欄位 ${name}（忽略）`);
        }
      }
    }

    // 2) Radio Group
    const radioMap: Record<string, string | undefined> = {
      parity: formData.parity,
      parity_num: formData.parity_num,
      Relation: formData.Relation
    };

    for (const [radioName, selected] of Object.entries(radioMap)) {
      if (!selected) continue;
      try {
        const rg = form.getRadioGroup(radioName);
        rg.select(String(selected));
        if (debugLog) console.log(`[Radio] ${radioName} -> ${selected}`);
      } catch (e: any) {
        if (debugLog) console.warn(`[Radio] 取得失敗 ${radioName}: ${e.message}`);
      }
    }

    // 3) CheckBox（值為 '1' 勾選）
    const checkboxNames = [
      'isFDataSource1', 'isFDataSource2',
      'isMDataSource1', 'isMDataSource2'
    ];

    for (const cbName of checkboxNames) {
      const val = formData[cbName];
      if (val === undefined) continue;
      try {
        const cb = form.getCheckBox(cbName);
        if (val === '1') {
          cb.check();
        } else {
          cb.uncheck();
        }
        if (debugLog) console.log(`[CheckBox] ${cbName} -> ${val === '1' ? 'checked' : 'unchecked'}`);
      } catch (e: any) {
        if (debugLog) console.warn(`[CheckBox] 取得失敗 ${cbName}: ${e.message}`);
      }
    }

    // 4) 若有 Button (SignatureFileName) 之後想放簽名，可在此處理
    if (formData.SigFileName) {
      try {
        // 假設存放在 /uploads/signatures/ (依實際位置調整)
        const sigPath = path.resolve(process.cwd(), '../uploads/signature/', formData.SigFileName);
        // 讀取圖片 buffer
        const imageBytes = fs.readFileSync(sigPath);

        // 假設是 PNG
        const signatureImage = await pdfDoc.embedPng(imageBytes);

        // 取得要畫的頁面（假設第1頁，index=0，如有多頁請調整）
        const page = pdfDoc.getPages()[0];

        // 設定簽名圖要放的位置與大小（單位是 PDF points，1 pt 約等於 1/72 吋）
        // 通常需你手動微調，這裡給個範例座標
        // 你的欄位資訊（根據你量的數值）
        const sigX = this.mm2pt(23.45);
        const sigWidth = this.mm2pt(34.02);
        const sigHeight = this.mm2pt(12);
        const pageHeight = this.mm2pt(297); // A4 高度
        const sigTop = this.mm2pt(205);
        const sigY = pageHeight - sigTop - sigHeight;

        page.drawImage(signatureImage, {
          x: sigX,
          y: sigY,
          width: sigWidth,
          height: sigHeight,
        });

        if (debugLog) {
          console.log(`[PDF] 簽名圖已嵌入 (${formData.SigFileName}) at (${sigX},${sigY},${sigWidth},${sigHeight})`);
        }
      } catch (e: any) {
        console.warn('[PDF] 嵌入簽名圖失敗:', e.message);
      }
    }

    // 5) 統一更新外觀（套中文字型）
    try {
      form.updateFieldAppearances(customFont);
    } catch (e: any) {
      console.warn('updateFieldAppearances 錯誤：', e.message);
    }

    // 6) Flatten
    if (flatten) {
      try {
        form.flatten();
      } catch (e: any) {
        console.warn('flatten 錯誤：', e.message);
      }
    }

    // 7) 輸出
    const outBytes = await pdfDoc.save();
    const outBuffer = Buffer.from(outBytes);

    // 8) 儲存檔案到指定路徑
    // const saveDir = path.join(process.cwd(), './uploads/referralcard/File');
    const saveDir = path.resolve(process.cwd(), '../uploads/referralcard/File');
    if (!fs.existsSync(saveDir)) fs.mkdirSync(saveDir, { recursive: true });
    const fileName = `${Date.now()}.pdf`;
    const filePath = path.join(saveDir, fileName);
    fs.writeFileSync(filePath, outBuffer);

    // 直接回傳檔名
    return fileName;
  }

  mm2pt(mm: number): number {
    return (mm / 25.4) * 72;
  }

  saveSignatureFile(buffer: Buffer, originalName: string): string {
    const ext = path.extname(originalName).toLowerCase();
    // const dir = path.join(process.cwd(), './uploads/referralcard/File');
    const dir = path.resolve(process.cwd(), '../uploads/referralcard/File');

    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const fileName = `${Date.now()}${ext}`;
    const filePath = path.join(dir, fileName);
    fs.writeFileSync(filePath, buffer);

    return fileName; // 之後你就可以把這個 fileName 存進資料庫
  }

  // async generateAgreementPdf(formData: Record<string, string>): Promise<Buffer> {
  //   // PDF 模板路徑
  //   const pdfPath = path.join(__dirname, '../../../pdf_template/家長同意書_112_v1.pdf');
  //   // 中文字型路徑
  //   const fontPath = path.join(__dirname, '../../../pdf_template/kaiu.ttf');

  //   // 讀取 PDF 模板
  //   const existingPdfBytes = fs.readFileSync(pdfPath);
  //   const pdfDoc = await PDFDocument.load(existingPdfBytes);

  //   // 註冊 fontkit (必須在 embedFont 前)
  //   pdfDoc.registerFontkit(fontkit);

  //   // 讀取中文字型
  //   const fontBytes = fs.readFileSync(fontPath);
  //   const customFont = await pdfDoc.embedFont(fontBytes);

  //   // 取得表單
  //   const form = pdfDoc.getForm();
  //   const fields = form.getFields();

  //   console.log('欄位總數 =', fields.length);
  //   for (const f of fields) {
  //     console.log(`${f.getName()}  ->  ${f.constructor.name}`);
  //   }

  //   // 取得 Radio Group
  //   const parityField = form.getRadioGroup('parity');
  //   const parity_numField = form.getRadioGroup('parity_num');
  //   const RelationField = form.getRadioGroup('Relation');

  //   // 這四個是 PDF 中的核取方塊欄位名稱
  //   const checkBoxNames = [
  //     'isMDataSource1',
  //     'isMDataSource2',
  //     'isFDataSource1',
  //     'isFDataSource2'
  //   ];

  //   for (const name of checkBoxNames) {
  //     try {
  //       const cb = form.getCheckBox(name);
  //       if (formData[name] === '1') {
  //         cb.check();
  //       } else {
  //         cb.uncheck();
  //       }
  //       // eslint-disable-next-line @typescript-eslint/no-unused-vars
  //     } catch (err) {
  //       console.warn(`核取方塊欄位 ${name} 不存在，已略過`);
  //     }
  //   }

  //   // 是否為多胎
  //   if (formData.parity === '1') {
  //     parityField.select('1');
  //   } else if (formData.parity === '2') {
  //     parityField.select('2');
  //   }

  //   // 胎次選擇
  //   if (formData.parity_num === '1') {
  //     parity_numField.select('1');
  //   } else if (formData.parity_num === '2') {
  //     parity_numField.select('2');
  //   } else if (formData.parity_num === '3') {
  //     parity_numField.select('3');
  //   }

  //   // 聯絡人關係
  //   if (formData.Relation === '1') {
  //     RelationField.select('1');
  //   } else if (formData.Relation === '2') {
  //     RelationField.select('2');
  //   } else if (formData.Relation === '3') {
  //     RelationField.select('3');
  //   } else if (formData.Relation === '4') {
  //     RelationField.select('4');
  //   } else if (formData.Relation === '5') {
  //     RelationField.select('6');
  //   } else if (formData.Relation === '6') {
  //     RelationField.select('6');
  //   }

  //   // 自動對應 formData 的 key 與 PDF 欄位
  //   for (const key of Object.keys(formData)) {
  //     try {
  //       const field = form.getTextField(key); // 取得 PDF 欄位
  //       field.setText(formData[key] || '');   // 填入文字
  //       field.updateAppearances(customFont);  // 更新外觀並套用中文字型
  //       // eslint-disable-next-line @typescript-eslint/no-unused-vars
  //     } catch (err) {
  //       console.warn(`PDF 欄位 "${key}" 不存在，已略過`);
  //     }
  //   }

  //   // 將表單展平，不可再編輯
  //   form.flatten();

  //   // 儲存 PDF
  //   const pdfBytes = await pdfDoc.save();
  //   return Buffer.from(pdfBytes);
  // }
  //#endregion

  //#region 個案管理紀錄
  async getMgmtList(searchParams: any): Promise<any[]> {
    const CaseID = searchParams.CaseID;

    // 直接用 findBy 查詢
    const result = await this.childCareRecordsRepository.findBy({
      FormsHeadID: CaseID,
      IsDel: false
    });
    const newResult = result.map(item => {
      const { ID, ...rest } = item;
      return {
        ...rest,
        CRID: ID
      };
    });

    // 不需要 getRawMany()
    return newResult;
  }

  async updateMgmtForm(data: any): Promise<boolean> {
    const CRID = data.CRID;
    const newData = { ...data };
    delete newData.CRID;

    try {
      // 新增資料
      if (!CRID) {
        const CRRes = await this.childCareRecordsRepository.save(newData);

        // 新增失敗判斷
        if (!CRRes) return false;

      } else { // 編輯資料
        const CRinfo = await this.childCareRecordsRepository.findOne({ where: { ID: CRID } });
        if (CRinfo) {

          const CRUpdateRes = await this.childCareRecordsRepository.update(CRinfo.ID, newData);
          if (!CRUpdateRes) return false;
        } else {
          return false;
        }
      }
      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      // 有任何例外都回傳 false
      return false;
    }
  }

  async deleteMgmtForm(data: any): Promise<boolean> {
    const CRID = data.CRID;
    const ModifyUserID = data.ModifyUserID;
    const ModifyDate = data.ModifyDate;

    try {
      // 只有有 ID 才能刪除
      if (!CRID) {
        return false;
      }

      // 先查詢資料是否存在
      const CRinfo = await this.childCareRecordsRepository.findOne({ where: { ID: CRID } });

      if (!CRinfo) {
        return false;
      }

      // 執行軟刪除
      const CRDeleteRes = await this.childCareRecordsRepository.update(
        { ID: CRID },
        { IsDel: true, ModifyUserID: ModifyUserID, ModifyDate: ModifyDate }
      );

      // 判斷是否真的有資料被更新
      if (!CRDeleteRes || !CRDeleteRes.affected || CRDeleteRes.affected === 0) {
        return false;
      }

      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      // 有任何例外都回傳 false
      return false;
    }
  }
  //#endregion

  //#region 預防保健紀錄
  async getHealthAnswer(searchParams: any): Promise<any> {
    const colNames = [
      "頭", "皮膚", "耳朵", "口", "咽", "頸", "胸", "心音", "腹", "四肢",
      "外生殖器", "神經肌肉發展", "其他"
    ];

    const HealthAnswer1 = await this.t_ReferralDataRepository.find({
      where: {
        FormHeadID: searchParams.FormHeadID
      }
    });

    // 將數字字串轉為中文字串
    const formattedAnswerWithChinese = HealthAnswer1.map(item => {
      let reasonStr = '';
      if (item.BodyGeneralReason) {
        reasonStr = item.BodyGeneralReason
          .split(',')
          .map(num => {
            const idx = Number(num) - 1;
            return colNames[idx];
          })
          .filter(name => !!name)
          .join('、');
      }
      return {
        ...item,
        BodyGeneralReasonStr: reasonStr // 新增一個中文描述欄位
      };
    });

    // 轉換日期格式
    const formattedAnswer1 = formattedAnswerWithChinese.map(item => ({
      ...item,
      Created: item.Created ? this.formatDate(item.Created) : null,
      FuncDate: item.FuncDate ? this.formatDate(item.FuncDate) : null,
      Birthday: item.Birthday ? this.formatDate(item.Birthday) : null,
    }));


    const HealthAnswer2 = await this.t_CHMSSDATARepository.find({
      where: {
        FormHeadID: searchParams.FormHeadID,
        Col1: '1' //只找出1.5-2歲
      }
    });

    let values: any[] = [];
    if (HealthAnswer2 && HealthAnswer2.length > 0) {
      values = [
        HealthAnswer2[0].Col26, HealthAnswer2[0].Col27, HealthAnswer2[0].Col28,
        HealthAnswer2[0].Col29, HealthAnswer2[0].Col30, HealthAnswer2[0].Col31,
        HealthAnswer2[0].Col32, HealthAnswer2[0].Col33, HealthAnswer2[0].Col34,
        HealthAnswer2[0].Col35, HealthAnswer2[0].Col36, HealthAnswer2[0].Col37,
        HealthAnswer2[0].Col38,
      ];
    } else {
      values = Array(13).fill(null); // 或依你的需求填空值
    }

    // 只有值為 1 才帶入
    const bodyGeneralReasonStr = values
      .map((val, idx) => (val === 1 ? colNames[idx] : null))
      .filter(name => !!name)
      .join("、");

    // 答案整理
    const formattedAnswer2 = HealthAnswer2.map(item => ({
      //其他
      AgeType: item.Col1, //資料格式(1：1.5-2歲、2：3-7歲)
      City: item.Col8, //現住地縣市
      FuncDate: item.Col2 ? this.formatDate(item.Col2) : null, //就醫日期

      //基本資料      
      Name: item.Col93, //姓名
      PersonalID: item.Col4, //身分證字號
      Phone1: item.Phone1, //聯絡電話1      
      Birthday: item.Col5 ? this.formatDate(item.Col5) : null, //出生日期
      Sex: item.Col3, //性別
      Address: item.Address, //地址
      Height: item.Col9 ? parseInt(item.Col9, 10) / 10 : null, // 身高
      HeightPercent: item.Col10, //身高百分位
      Weight: item.Col11 ? parseInt(item.Col11, 10) / 10 : null, // 體重
      WeightPercent: item.Col12, //體重百分位
      Head: item.Col13 ? parseInt(item.Col13, 10) / 10 : null, // 頭圍
      HeadPercent: item.Col14, //頭圍百分位

      //健康評估及建議措施
      HealthResult: String(item.Col15), //健康評估
      GrowCheck: String(item.Col16),  //需注意或異常項目-生長評估
      GrowResult: String(item.Col17), //建議處置-生長評估
      BodyCheck: String(item.Col18), //需注意或異常項目-身體檢查
      BodyResult: String(item.Col19), //建議處置-身體檢查
      DevelopCheck: String(item.Col20), //需注意或異常項目-發展評估
      DevelopResult: String(item.Col21), //建議處置-發展評估

      //需注意或異常項目
      //生長評估
      GrowReason1: String(item.Col22), //生長評估需注意或異常項目-身高問題
      GrowReason2: String(item.Col23), //生長評估需注意或異常項目-體重問題
      GrowReason3: String(item.Col24), //生長評估需注意或異常項目-頭圍問題
      //身體檢查
      BodyReason0: String(item.Col25), //身體檢查需注意或異常項目-一般檢查
      BodyGeneralReasonStr: bodyGeneralReasonStr, //發展評估問題
      BodyReason1: String(item.Col39), //身體檢查需注意或異常項目-眼睛檢查
      BodyReason2: String(item.Col40), //身體檢查需注意或異常項目-對聲音反應
      BodyReason3: String(item.Col41), //身體檢查需注意或異常項目-口腔檢查
      //發展異常題項
      Question7: item.Col42, //發展狀況需注意或異常項目-動作
      Question8: item.Col45, //發展狀況需注意或異常項目-語言
      Question9: item.Col50, //發展狀況需注意或異常項目-認知
      Question10: item.Col53, //發展狀況需注意或異常項目-社會情緒
      Question11: item.Col56, //發展狀況需注意或異常項目-其他
      //家長紀錄是項「發展狀況」選項
      Col1: item.Col43, //發展狀況異常-動作題項(題項A1)
      Col2: item.Col44, //發展狀況異常-動作題項(題項A2)
      Col3: item.Col46, //發展狀況異常-語言題項(題項A3)
      Col4: (item.Col47 === 1 || item.Col51 === 1) ? 1 : 0, //發展狀況異常-語言題項(題項A4)
      Col5: item.Col48, //發展狀況異常-語言題項(題項A5)
      Col6: item.Col54, //發展狀況異常-社會情緒題項(題項A6)
      Col7: item.Col49, //發展狀況異常-語言題項(題項A7)      
      Col8: item.Col55, //發展狀況異常-社會情緒題項(題項A8)
      Col9: item.Col52, //發展狀況異常-認知題項(題項A9)
      Col10: item.Col95, //發展狀況異常-認知題項(題項A10)

      //健保卡
      ICCode: item.Col90, //健保卡就醫序號
      HospitalID: item.Col91, //醫事機構代碼
    }));

    const mergedArray = [...formattedAnswer1, ...formattedAnswer2];

    return mergedArray;
  }

  async getHealthQuestion(searchParams: any): Promise<any> {
    const HealthQuestion: any = await this.preventiveHealthCareRepository.findOne({
      where: {
        ICCode: searchParams.ICCode
      }
    });

    if (HealthQuestion && HealthQuestion.Question) {
      let questions = JSON.parse(HealthQuestion.Question);

      // 統一格式成多種題目外層陣列
      if (!Array.isArray(questions[0])) {
        // 如果questions的第一個元素不是陣列，代表只有一種題目，把它包成一層
        questions = [questions];
      }

      HealthQuestion.questions = questions;
    }

    return HealthQuestion;
  }
  //#endregion

  //#region 個案通報轉介單
  async getReferralList(searchParams: any): Promise<any[]> {
    const CaseID = searchParams.CaseID;

    // 直接用 findBy 查詢
    const result = await this.referralRepository.findBy({
      PrincipalID: CaseID,
      IsDel: false
    });
    const newResult = result.map(item => {
      const { ID, ...rest } = item;
      return {
        ...rest,
        RFID: ID
      };
    });

    // 不需要 getRawMany()
    return newResult;
  }

  async updateReferralForm(data: any): Promise<boolean> {
    const RFID = data.RFID;
    const newData = { ...data };
    delete newData.RFID;

    try {
      // 新增資料
      if (!RFID) {
        const RFRes = await this.referralRepository.save(newData);

        // 新增失敗判斷
        if (!RFRes) return false;

      } else { // 編輯資料
        const RFinfo = await this.referralRepository.findOne({ where: { ID: RFID } });
        if (RFinfo) {

          const RFUpdateRes = await this.referralRepository.update(RFinfo.ID, newData);
          if (!RFUpdateRes) return false;
        } else {
          return false;
        }
      }
      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      // 有任何例外都回傳 false
      return false;
    }
  }

  async deleteReferralForm(data: any): Promise<boolean> {
    const RFID = data.RFID;

    try {
      // 只有有 ID 才能刪除
      if (!RFID) {
        return false;
      }

      // 先查詢資料是否存在
      const RFinfo = await this.referralRepository.findOne({ where: { ID: RFID } });

      if (!RFinfo) {
        return false;
      }

      // 執行軟刪除
      const RFDeleteRes = await this.referralRepository.update(
        { ID: RFID },
        { IsDel: true }
      );

      // 判斷是否真的有資料被更新
      if (!RFDeleteRes || !RFDeleteRes.affected || RFDeleteRes.affected === 0) {
        return false;
      }

      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      // 有任何例外都回傳 false
      return false;
    }
  }
  //#endregion

  //#region 居家訪視紀錄單
  async getVisitList(searchParams: any): Promise<any[]> {
    const CaseID = searchParams.CaseID;

    const visitdata = this.questionMatchRepository
      .createQueryBuilder('qmatch')
      .leftJoin(
        'ChildQuestion',
        'cquestion',
        'cquestion.ID = qmatch.QID'
      )
      .leftJoin(
        'HomeCare',
        'hcare',
        'hcare.PrincipalID = qmatch.UserID AND hcare.ExcuteDate = qmatch.VisitDate'
      )
      .select([
        'qmatch.UserID AS CaseID',
        'qmatch.ID AS QMID',
        'hcare.ID AS HCID',
        'qmatch.VisitDate AS VisitDate',
        'cquestion.Title AS VisitTitle',
      ])
      .where('qmatch.UserID = :CaseID', { CaseID: CaseID })
      .andWhere('qmatch.IsDel = 0') //排除已刪除資料
      .andWhere('hcare.IsDel = 0') //排除已刪除資料

    const visitResult = await visitdata.getRawMany();

    if (visitResult && visitResult.length > 0) {
      return visitResult;
    }
    return [];
  }

  async getVisitQuestion(searchParams: any): Promise<any> {
    const childQuestion: any = await this.childQuestionRepository.findOne({
      where: {
        Types: searchParams.Types
      }
    });

    if (childQuestion && childQuestion.Question) {
      // 解析問題 JSON，並新增到 childQuestion 物件
      childQuestion.questions = JSON.parse(childQuestion.Question);
    }

    return childQuestion;
  }

  async getVisitAnswer(searchParams: any): Promise<any> {
    const QM_Answer = await this.questionMatchRepository.findOne({
      where: { ID: searchParams.QMID }
    });

    const HC_Answer = await this.homeCareRepository.findOne({
      where: { ID: searchParams.HCID }
    });

    // 處理 QM_Answer.Answer
    let QM_AnswerArray = [];
    if (QM_Answer && QM_Answer.Answer) {
      try {
        QM_AnswerArray = JSON.parse(QM_Answer.Answer);
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (error) {
        QM_AnswerArray = [];
      }
    }

    return {
      QM_Answer: { ...QM_Answer, Answer: QM_AnswerArray },
      HC_Answer
    };
  }

  async updateVisitForm(data: any): Promise<boolean> {
    const { questionMatch, homeCare } = data;
    const QMID = questionMatch.ID;
    const HCID = homeCare.ID;

    try {
      // 新增資料
      if (!QMID && !HCID) {
        const QMRes = await this.questionMatchRepository.save(questionMatch);
        const HCRes = await this.homeCareRepository.save(homeCare);

        // 新增失敗判斷
        if (!QMRes || !HCRes) return false;

      } else { // 編輯資料
        const QMinfo = await this.questionMatchRepository.findOne({ where: { ID: QMID } });
        if (QMinfo) {
          const QMUpdateRes = await this.questionMatchRepository.update(QMinfo.ID, questionMatch);
          if (!QMUpdateRes) return false;
        } else {
          return false;
        }

        const HCinfo = await this.homeCareRepository.findOne({ where: { ID: HCID } });
        if (HCinfo) {
          const HCUpdateRes = await this.homeCareRepository.update(HCinfo.ID, homeCare);
          if (!HCUpdateRes) return false;
        } else {
          return false;
        }
      }
      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      // 有任何例外都回傳 false
      return false;
    }
  }

  async deleteVisitForm(data: any): Promise<boolean> {
    const QMID = data.QMID;
    const HCID = data.HCID;

    try {
      // 只有有 ID 才能刪除
      if (!QMID || !HCID) {
        return false;
      }

      // 先查詢資料是否存在
      const QMinfo = await this.questionMatchRepository.findOne({ where: { ID: QMID } });
      const HCinfo = await this.homeCareRepository.findOne({ where: { ID: HCID } });

      if (!QMinfo || !HCinfo) {
        return false;
      }

      // 執行軟刪除
      const QMDeleteRes = await this.questionMatchRepository.update(
        { ID: QMID },
        { IsDel: true }
      );

      const HCDeleteRes = await this.homeCareRepository.update(
        { ID: HCID },
        { IsDel: true }
      );

      // 將結果放進陣列，批次判斷
      const results = [QMDeleteRes, HCDeleteRes];

      const hasAllUpdated = results.every(res => res && res.affected && res.affected > 0);

      if (!hasAllUpdated) {
        return false;
      }

      return true;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      // 有任何例外都回傳 false
      return false;
    }
  }
  //#endregion

  //#region 其他功能
  // 日期格式化函式
  formatDate(dateInput: string | Date): string {
    let date: Date;

    if (typeof dateInput === 'string') {
      // 判斷是否為 yyyyMMdd 格式
      if (/^\d{8}$/.test(dateInput)) {
        // 解析 yyyyMMdd
        const year = parseInt(dateInput.substring(0, 4), 10);
        const month = parseInt(dateInput.substring(4, 6), 10) - 1; // JS 月份要 -1
        const day = parseInt(dateInput.substring(6, 8), 10);
        date = new Date(year, month, day);
      } else {
        // 其它字串格式直接 new Date
        date = new Date(dateInput);
      }
    } else {
      // 已經是 Date 物件
      date = dateInput;
    }

    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  // 計算今日與生日的年齡差
  getAgeDiff(birth: Date, ref: Date) {
    let y = ref.getFullYear() - birth.getFullYear();
    let m = ref.getMonth() - birth.getMonth();
    let d = ref.getDate() - birth.getDate();
    if (d < 0) { m -= 1; d += new Date(ref.getFullYear(), ref.getMonth(), 0).getDate(); }
    if (m < 0) { y -= 1; m += 12; }
    return { y, m, d };
  }
  //#endregion
}
