import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { KidsCaseBase } from './kids-case-base.entity';
import { DoctorJobRules } from './doctorJobRules.entity';
import { FormsHead } from '../old_db/entity/formshead.entity';
import { ModuleFile } from '../Module_File/Module_File.entiry';
import { ModuleImage } from '../Module_Image/Module_Image.entity';
import { Childs } from '../childs/childs.entity'
import { ChildQuestion } from '../ChildQuestion/ChildQuestion.entity';
import { HomeCare } from '../HomeCare/HomeCare.entity'
import { QuestionMatch } from '../QuestionMatch/QuestionMatch.entity'
import { Referral } from '../referral/Referral.entity'
import { extname } from 'path';
import * as dayjs from 'dayjs';
import * as fs from 'fs';
import * as path from 'path';



@Injectable()
export class KidsCaseBaseService {
  private readonly filePath: string;
  private readonly visitformPath: string;
  private readonly referralTemplatePath: string;
  private readonly referralFormPath: string;
  private readonly mgmtTemplatePath: string;
  private readonly mgmtFormPath: string;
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
    private referralRepository: Repository<Referral>
  ) {
    this.filePath = path.join(__dirname, '../../testdata/cases.json');
    this.visitformPath = path.join(__dirname, '../../testdata/visit_form.json');
    this.referralTemplatePath = path.join(__dirname, '../../testdata/referral_template.json');
    this.referralFormPath = path.join(__dirname, '../../testdata/referral_form.json');
    this.mgmtTemplatePath = path.join(__dirname, '../../testdata/mgmt_template.json');
    this.mgmtFormPath = path.join(__dirname, '../../testdata/mgmt_form.json');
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
        existingRecord = await this.kidsCaseBaseRepository.findOne({
          where: {
            ID: data.CaseID,
          },
        });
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

  // 刪除還沒改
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


      ]);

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
      .where('formshead.ID = :CaseID', { CaseID: CaseID });

    const filedata = await this.moduleFileRepository
      .createQueryBuilder('moduleF')
      .select([
        'moduleF.ID AS FileID',
        'moduleF.FileDescription AS FileDescription',
        'moduleF.FileName AS FileName'
      ])
      .where('moduleF.ItemID = :CaseID', { CaseID: CaseID });

    const imagedata = await this.moduleImageRepository
      .createQueryBuilder('moduleI')
      .select([
        'moduleI.ID AS ImageID',
        'moduleI.ImageDescription AS ImageDescription',
        'moduleI.ImageName AS ImageName'
      ])
      .where('moduleI.ItemID = :CaseID', { CaseID: CaseID });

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

  //#region 訪視表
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
      .where('qmatch.UserID = :CaseID', { CaseID: CaseID });

    const visitResult = await visitdata.getRawMany();

    if (visitResult && visitResult.length > 0) {
      return visitResult;
    }
    return [];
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

      // 執行刪除
      const QMDeleteRes = await this.questionMatchRepository.delete(QMID);
      const HCDeleteRes = await this.homeCareRepository.delete(HCID);

      // 判斷刪除是否成功
      if (!QMDeleteRes || !HCDeleteRes) {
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

  //#region 個案通報轉介單
  // async getReferralForm(searchParams: any): Promise<any[]> {
  //   if (!fs.existsSync(this.referralTemplatePath)) {
  //     return [];
  //   }

  //   const fileData = fs.readFileSync(this.referralTemplatePath, 'utf8');
  //   const caseList = JSON.parse(fileData);

  //   if (searchParams.mode === 'add') {
  //     return Array.isArray(caseList) ? caseList : [caseList];
  //   }
  //   return Array.isArray(caseList) ? caseList : [caseList];
  // }

  // async getReferralList(searchParams: any): Promise<any[]> {
  //   if (!fs.existsSync(this.referralFormPath)) {
  //     return [];
  //   }

  //   const fileData = fs.readFileSync(this.referralFormPath, 'utf8');
  //   const caseList = JSON.parse(fileData);

  //   if (!searchParams.CaseID) {
  //     return [];
  //   }

  //   // 找出符合 CaseID 的資料
  //   const matched = caseList.filter((item: any) => item.CaseID === searchParams.CaseID);
  //   return matched;
  // }

  async getReferralList(searchParams: any): Promise<any[]> {
    const CaseID = searchParams.CaseID;

    // 直接用 findBy 查詢
    const result = await this.referralRepository.findBy({ PrincipalID: CaseID });

    // 不需要 getRawMany()
    return result;
  }

  // async updateReferralForm(dataList: any[]): Promise<boolean> {
  //   let caseList: any[] = [];

  //   // 讀取現有資料
  //   if (fs.existsSync(this.referralFormPath)) {
  //     const fileData = fs.readFileSync(this.referralFormPath, 'utf8');

  //     if (fileData.trim().length > 0) {
  //       caseList = JSON.parse(fileData);
  //     } else {
  //       caseList = [];
  //     }
  //   }

  //   // 🔍 取得目前所有 ReferralID 的最大值
  //   const allReferralIds = caseList
  //     .flatMap(item => item.referralForm || [])
  //     .map(r => parseInt(r?.ReferralID))
  //     .filter(id => !isNaN(id));
  //   let maxReferralId = allReferralIds.length > 0 ? Math.max(...allReferralIds) : 0;

  //   for (const data of dataList) {
  //     const caseIndex = caseList.findIndex(item => item.CaseID === data.CaseID);
  //     const referralIdFromClient = data.ReferralID ?? null;

  //     const newReferralData: any = {
  //       ReferralID: '',
  //       templateId: data.templateId,
  //       title: data.title,
  //       referral_items: data.referral_items ?? [],
  //       note: data.note ?? '',
  //     };

  //     if (caseIndex !== -1) {
  //       // 該個案存在
  //       if (!Array.isArray(caseList[caseIndex].referralForm)) {
  //         caseList[caseIndex].referralForm = [];
  //       }

  //       const referralIndex = caseList[caseIndex].referralForm.findIndex(r => r.ReferralID === referralIdFromClient);

  //       if (referralIdFromClient && referralIndex !== -1) {
  //         // 編輯 → 沿用原本的 ReferralID
  //         newReferralData.ReferralID = referralIdFromClient;
  //         caseList[caseIndex].referralForm[referralIndex] = newReferralData;
  //       } else {
  //         // 新增 → 產生新的 ReferralID
  //         newReferralData.ReferralID = String(++maxReferralId);
  //         caseList[caseIndex].referralForm.push(newReferralData);
  //       }
  //     } else {
  //       // 新個案 → 新增 Case 與轉介單
  //       newReferralData.ReferralID = String(++maxReferralId);
  //       const newEntry = {
  //         CaseID: data.CaseID,
  //         referralForm: [newReferralData]
  //       };
  //       caseList.push(newEntry);
  //     }
  //   }

  //   // 寫入檔案
  //   fs.writeFileSync(this.referralFormPath, JSON.stringify(caseList, null, 2), 'utf8');
  //   return true;
  // }

  async updateReferralForm(data: any): Promise<boolean> {
    const RFID = data.RFID;
    const newData = { ...data };
    delete newData.RID;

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

  //#region 預防保健紀錄表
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
  //#endregion
}
