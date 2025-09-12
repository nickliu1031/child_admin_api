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
import { Referral } from '../referral/Referral.entity';
import { ChildCareRecords } from '../ChildCareRecords/ChildCareRecords.entity';
import { PreventiveHealthCare } from '../PreventiveHealthCare/PreventiveHealthCare.entity'
import { T_ReferralData } from '../T_ReferralData/T_ReferralData.entity';
import { extname } from 'path';
import * as dayjs from 'dayjs';
import * as fs from 'fs';
import * as path from 'path';



@Injectable()
export class KidsCaseBaseService {
  private readonly healthFormPath: string;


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
  ) {
    this.healthFormPath = path.join(__dirname, '../../testdata/health_form.json');
  }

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
        itemId = existingRecord.ID; // 使用已存在的記錄 ID 作為 ItemID
      } else {
        // 資料[新增]
        const newRecord = await this.kidsCaseBaseRepository.save(data);
        itemId = newRecord.ID; // 新增後的記錄 ID 作為 ItemID
      }

      // 更新 Child 資料
      if (existingRecord.ID) {
        // 過濾掉不存在的欄位
        const entityChild = this.childsRepository.metadata.columns.map(col => col.propertyName);
        const cleanChildData: any = Object.keys(data)
          .filter(key => entityChild.includes(key))
          .reduce((obj, key) => {
            obj[key] = data[key];
            return obj;
          }, {});


        const childsinfo = await this.childsRepository.findOne({ where: { PrincipalID: existingRecord.ID }, });

        if (childsinfo) {
          // 資料[變更]
          await this.childsRepository.update(childsinfo.ID, cleanChildData);

        } else {
          // 資料[新增]
          cleanChildData.PrincipalID = existingRecord.ID;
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
        const fileExtension = extname(data.RefFileName).toLowerCase();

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
        const fileExtension = extname(data.SigFileName).toLowerCase();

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

        'city.AreaName AS AcceptHospsCity',
        'hosporgan.OrganName AS AcceptHospsName ',
        'account.C_NAME AS AcceptDocName ',

        'formshead.OwnerID AS OwnerID ',

        'child.ID AS ChildID',
        'child.CaseEndDate AS CaseEndDate',

        'review.CODE_DTL_DESC AS reviewStatusDesc'
      ])
      .andWhere('formshead.IsDel = 0') //排除已刪除資料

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
  async getHealthList(searchParams: any): Promise<any[]> {
    if (!fs.existsSync(this.healthFormPath)) {
      return [];
    }

    const fileData = fs.readFileSync(this.healthFormPath, 'utf8');
    const caseList = JSON.parse(fileData);

    if (!searchParams.CaseID) {
      return [];
    }

    // 找出符合 CaseID 的資料
    const matched = caseList.filter((item: any) => item.CaseID === searchParams.CaseID);
    return matched;
  }

  async getHealthAnswer(searchParams: any): Promise<any> {
    const HealthAnswer: any[] = await this.t_ReferralDataRepository.find({
      where: {
        FormHeadID: searchParams.FormHeadID
      }
    });

    // 轉換日期格式
    const formattedAnswer = HealthAnswer.map(item => ({
      ...item,
      Created: item.Created ? this.formatDate(item.Created) : null,
      FuncDate: item.FuncDate ? this.formatDate(item.FuncDate) : null,
      Birthday: item.Birthday ? this.formatDate(item.Birthday) : null
    }));

    return formattedAnswer;

  }

  async getHealthQuestion(searchParams: any): Promise<any> {
    const HealthQuestion: any = await this.preventiveHealthCareRepository.findOne({
      where: {
        ICCode: searchParams.ICCode
      }
    });

    // if (HealthQuestion && HealthQuestion.Question) {
    //   // 解析問題 JSON，並新增到 childQuestion 物件
    //   HealthQuestion.questions = JSON.parse(HealthQuestion.Question);
    // }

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
  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    // 補0用padStart
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
  //#endregion
}
