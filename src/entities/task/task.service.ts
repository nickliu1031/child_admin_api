import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApplyJoinContact } from '../applyjoincontact/apply-join-contact.entity';
import { PriorityList } from '../PriorityList/priority-list.entity';
import { CaseAcceptList } from '../caseAcceptList/case-accept-list.entity';
import { FormsHead } from '../old_db/entity/formshead.entity';

import { VerificationService } from '../verification/verification.service';
import { Account } from '../account/account.entity';
import * as crypto from 'crypto';

import { CommonService } from '../../common/common.service';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';

import * as SftpClient from 'ssh2-sftp-client';
import * as fs from 'fs';
import * as path from 'path';
import * as XLSX from 'xlsx';

//#region 個案資料移轉
import { KidsCaseBase } from '../kidsCaseBase/kids-case-base.entity';
import { HospitalOrgan } from '../hospitalorgan/hospital-organ.entity';
import { Childs } from '../childs/childs.entity';
import { ModuleFile } from '../Module_File/Module_File.entiry';
import { ModuleImage } from '../Module_Image/Module_Image.entity';
import { Referral } from '../referral/referral.entity';
import { HomeCare } from '../HomeCare/HomeCare.entity';
import { ChildCareRecords } from '../ChildCareRecords/ChildCareRecords.entity';
import { QuestionMatch } from './../QuestionMatch/QuestionMatch.entity';
import { Child } from '../old_db/entity/child.entity';
import { OldReferral } from '../old_db/entity/oldreferral.entity';
import { OldModuleFile } from '../old_db/entity/module_file.entity';
import { OldModuleImage } from '../old_db/entity/oldmoduleimage.entity';
import { OldHomeCare } from '../old_db/entity/oldhomecare.entity';
import { OldChildCareRecords } from '../old_db/entity/oldchildcarerecords.entity';
import { OldQuestionMatch } from '../old_db/entity/oldquestionmatch.entity';
//#endregion

//#region 教育訓練
import { QSCourseELearning } from '../credit/QS_CourseELearning.entity';
import { QSCourseELearningSection } from '../credit/QS_CourseELearningSection.entity';
import { QSLearningRecord } from '../credit/QS_LearningRecord.entity';
import { QSLearningScore } from '../credit/QS_LearningScore.entity';

const elearning_url_api = 'https://hpdcs.elearning.hpa.gov.tw/api';
const elearning_key = 'zLo4uq5OdDpBj3Ct86dhymMi';
//#endregion

//#region sftp 資料抓取
import { LBWInfant } from '../LBWInfant/LBWInfant.entity'; //低體重
import { BirthNotification } from '../BirthNotification/BirthNotification.entity'; // 出生通報
import { T_CHMSSDATA } from '../T_CHMSSDATA/T_CHMSSDATA.entity'; //預防保健 第5次
import { T_ReferralData } from '../T_ReferralData/T_ReferralData.entity'; //預防保健 1~4、6次

//#endregion

@Injectable()
export class TaskService {
  constructor(
    private readonly httpService: HttpService,
    private readonly commonService: CommonService,

    @InjectRepository(FormsHead, 'oldConnection')
    private formsHeadRepository: Repository<FormsHead>,
    @InjectRepository(Child, 'oldConnection')
    private oldchildsRepository: Repository<Child>,
    @InjectRepository(OldReferral, 'oldConnection')
    private oldreferralRepository: Repository<OldReferral>,
    @InjectRepository(OldModuleFile, 'oldConnection')
    private oldmoduleRepository: Repository<OldReferral>,
    @InjectRepository(OldModuleImage, 'oldConnection')
    private oldmoduleimageRepository: Repository<OldModuleImage>,
    @InjectRepository(OldHomeCare, 'oldConnection')
    private oldhomecareRepository: Repository<OldHomeCare>,
    @InjectRepository(OldChildCareRecords, 'oldConnection')
    private oldchildcarerecordsRepository: Repository<OldChildCareRecords>,
    @InjectRepository(OldQuestionMatch, 'oldConnection')
    private oldquestionmatchRepository: Repository<OldQuestionMatch>,
    @InjectRepository(ApplyJoinContact)
    private readonly applyJoinContactRepository: Repository<ApplyJoinContact>,
    @InjectRepository(PriorityList)
    private PriorityListRepository: Repository<PriorityList>,
    @InjectRepository(CaseAcceptList)
    private caseAcceptListRepository: Repository<CaseAcceptList>,
    private readonly verificationService: VerificationService,
    @InjectRepository(Account)
    private accountRepository: Repository<Account>,

    @InjectRepository(QSCourseELearning)
    private qSCourseELearningRepository: Repository<QSCourseELearning>,
    @InjectRepository(QSCourseELearningSection)
    private qSCourseELearningSectionRepository: Repository<QSCourseELearningSection>,
    @InjectRepository(QSLearningRecord)
    private learningRecordRepository: Repository<QSLearningRecord>,
    @InjectRepository(QSLearningScore)
    private learningScoreRepository: Repository<QSLearningScore>,

    @InjectRepository(LBWInfant)
    private LBWInfantRepository: Repository<LBWInfant>,
    @InjectRepository(BirthNotification)
    private BirthNotificationRepository: Repository<BirthNotification>,
    @InjectRepository(T_CHMSSDATA)
    private T_CHMSSDATARepository: Repository<T_CHMSSDATA>,
    @InjectRepository(T_ReferralData)
    private T_ReferralDataRepository: Repository<T_ReferralData>,

    @InjectRepository(KidsCaseBase)
    private readonly kidsCaseBaseRepository: Repository<KidsCaseBase>,
    @InjectRepository(HospitalOrgan)
    private readonly hospitalOrganRepository: Repository<HospitalOrgan>,
    @InjectRepository(Childs)
    private readonly childsRepository: Repository<Childs>,
    @InjectRepository(Referral)
    private readonly referralRepsoitory: Repository<Referral>,
    @InjectRepository(ModuleFile)
    private readonly modulefileRepsoitory: Repository<ModuleFile>,
    @InjectRepository(ModuleImage)
    private readonly moduleimageRepsoitory: Repository<ModuleImage>,
    @InjectRepository(HomeCare)
    private readonly homecareRepsoitory: Repository<HomeCare>,
    @InjectRepository(ChildCareRecords)
    private readonly childcarerecordsRepsoitory: Repository<ChildCareRecords>,
    @InjectRepository(QuestionMatch)
    private readonly questionmatchRepsoitory: Repository<QuestionMatch>,
  ) {
    setTimeout(() => {
      this.fetchPreventiveCare()
    }, 5000);
  }

  //#region Main


  async search() {
    try {
      // const encryptedId = 'euJ83qZ6VfSzAPdDLll13g=='; // Base64 字串
      // const key = 'CIli1h1||i!!l--d'; // 解密金鑰（需與舊系統一致）

      // const decryptedId = this.AES_Decrypt(encryptedId, key);
      // console.log('解密後的身份證:', decryptedId); 

      //*** Daily Jobs ****/
      // 1. 取得資料
      const UpdateCaseDataResult = await this.findUpdateCaseData();

      // 2. 分析資料
      const dailyData = await this.analyzeDailyData(UpdateCaseDataResult);

      // 3. 更新資料
      await this.updateCaseStatuses(dailyData);

      let weeklyData = null;

      //*** Weekly Jobs ****/
      const today = new Date();
      if (today.getDay() === 0) {  // 只有星期日才執行
        // 1. 取得資料
        const WeeklyApplyCaseResult = await this.findWeeklyApplyCase();
        const WeeklyAllCasesResult = await this.findWeeklyAllCases();

        // 2. 分析資料
        weeklyData = await this.analyzeWeeklyCases(WeeklyApplyCaseResult, WeeklyAllCasesResult);

        // 3. 更新資料
        await this.sendWeeklyEmail(weeklyData);
      }

      return { dailyData, weeklyData };
    } catch (error) {
      console.error('Search error:', error);
      throw error;
    }
  }
  //#endregion


  //#region Daily Jobs
  // 找出新系統的案子 & 狀態1 狀態3
  private async findUpdateCaseData() {
    // 找出新系統案子
    const query = this.applyJoinContactRepository
      .createQueryBuilder('apply')
      .leftJoin(
        'CASE_ACCEPT_LIST',
        'caseAccept',
        'apply.Sno = caseAccept.APPLY_JOIN_CONTACT_ID',
      )
      .leftJoin(
        'PRIORITY_LIST',
        'priority',
        'caseAccept.PRIORITY_LIST_ID = priority.PRIORITY_LIST_ID',
      )
      .leftJoinAndSelect(
        'CODE_DTL',
        'code',
        'apply.ContactStatus = code.CODE_NO AND code.CODE_ID = :codeId1',
        { codeId1: 'CONTACT_STATUS' },
      )
      .leftJoinAndSelect(
        'CODE_DTL',
        'code1',
        'caseAccept.STATUS = code1.CODE_NO AND code1.CODE_ID = :codeId2',
        { codeId2: 'CASE_ACCEPT_LIST_STATUS' },
      )
      .leftJoin(
        'HospitalOrgan',
        'HospitalO',
        'priority.KIDS_HOPS_CODE = HospitalO.OrganCode',
      )
      .leftJoin(
        'ACCOUNT',
        'account',
        'priority.KIDS_DOCTOR_CODE = account.USERNAME',
      )
      .leftJoin(
        'HospitalOrgan',
        'HealthBureau',
        'HospitalO.OrganCityCode = HealthBureau.OrganCityCode AND HealthBureau.OrganRole = :organRole',
        { organRole: '1' },
      )
      .select([
        'apply.Sno AS Sno',
        'apply.ContactName AS ContactName',
        'apply.ContactTel AS ContactTel',
        'apply.ContacteMail AS ContactEmail',
        'apply.ContacCaseNO AS ContacCaseNO',
        'apply.CaseVerifyCode AS CaseVerifyCode',
        'apply.KidsBD AS KidsBD',
        'apply.LivingCityCode AS LivingCityCode',
        'apply.LivingAreaCode AS LivingAreaCode',
        'apply.CreateDT AS CreateDT',
        'RTRIM(apply.ContactStatus) AS ContactStatus',
        'apply.CloseReason AS CloseReason',
        'apply.TransferHospsCode AS TransferHospsCode',
        'apply.TransferHospsName AS TransferHospsName',
        'apply.TransferHospsDT AS TransferHospsDT',
        'apply.ProcessUnit AS ProcessUnit',
        'apply.ModifyDT AS ModifyDT',
        'apply.ModifyUser AS ModifyUser',
        'TRIM(apply.parity) AS Parity',
        'apply.parity_num AS Parity_num',
        'apply.Relation AS Relation',
        'apply.RelationOther AS RelationOther',
        'apply.ChildName AS ChildName',
        'apply.ChildIdno AS ChildIdno',
        'apply.ChildSex AS ChildSex',
        'apply.ContactIdno AS ContactIdno',
        'apply.LivingAdressZip AS LivingAdressZip',
        'apply.LivingAdress AS LivingAdress',
        'apply.Nationality AS Nationality',
        'apply.NationalityOther AS NationalityOther',
        'apply.OldCaseId AS OldCaseId',
        'apply.MomIdno AS MomIdno',
        'apply.ChildBrDt AS ChildBrDt',
        'code.CODE_DTL_DESC AS ContactStatusDesc',
        'caseAccept.VERSION AS CaseVersion',
        'caseAccept.LAST_UPDATED AS CaseLastUpdated',
        'caseAccept.STATUS AS CaseStatus',
        'code1.CODE_DTL_DESC AS StatusDesc',
        'caseAccept.STATUS_OTHER AS StatusOther',
        'priority.PRIORITY_LIST_ID AS PriorityListId',
        'priority.KIDS_HOPS_CODE AS KidsHopsCode',
        'priority.KIDS_HOPS_NAME AS KidsHopsName',
        'priority.KIDS_DOCTOR_CODE AS KidsDoctorCode',
        'priority.KIDS_DOCTOR_NAME AS KidsDoctorName',
        'account.EMAIL AS KidsDoctorEmail',
        'priority.SEQ AS SEQ',
        'HospitalO.OrganCityCode AS HospCityCode',
        'HospitalO.OrganAreaCode AS HospAreaCode',
        'HealthBureau.OrganSno AS OrganSno',
      ])
      .where('caseAccept.STATUS IN (:...statuses)', { statuses: ['1', '3', ''] }) //只找出'媒合中' '待簽署通知函'跟還沒輪到的志願序
      .andWhere('apply.IsActive = :IsActive', { IsActive: '1' }) //過濾掉已關閉的案件
      .orderBy('ContacCaseNO', 'DESC');

    const result = await query.getRawMany();
    return result;
  }

  // 找出舊系統案子
  private async findOldCaseData(searchParams: any) {
    const query = this.formsHeadRepository
      .createQueryBuilder('fh')
      .leftJoin('Child', 'c', 'fh.ID = c.PrincipalID')
      .leftJoin('MedicalInstitution', 'mi', 'fh.MID = mi.ID')
      .leftJoin('Users', 'users', 'fh.OwnerID = users.ID')
      .select([
        `'' AS Sno`,
        'fh.ID AS ContacCaseNO',
        'fh.contactTypes AS Contactrelation',
        'fh.ContactName AS ContactName',
        'c.IsNationality AS MomNationality',
        'fh.MotherScCode AS Kidmontherid',
        'fh.ContactTel AS ContactTel',
        'NULL AS ContactTelVerify',
        'fh.ContactEmail AS ContacteMail',
        'NULL AS CaseVerifyCode',
        `CASE 
        WHEN fh.BirthDay <= GETDATE() THEN 1
        ELSE 0
      END AS IsBorn`,
        'fh.Name AS KidName',
        'fh.ScCode AS KidId',
        `CASE 
        WHEN fh.ScCode IS NOT NULL AND fh.ScCode != '' THEN 0 
        ELSE 1 
      END AS KidNoCensus`,
        'CONVERT(VARCHAR(10), fh.BirthDay, 126) AS kidbirthdate',
        'fh.MultipleBirths AS Parity',
        'CAST(ISNULL(fh.Fetus, 0) AS INT) AS ParityNum',
        'fh.City AS LivingCityCode',
        'fh.Country AS LivingAreaCode',
        'fh.Address AS LivingAdress',
        `'' AS RegCityCode`,
        `'' AS RegAreaCode`,
        `'' AS RegAddress`,
        'CONVERT(VARCHAR(10), fh.CreateDate, 126) AS CreateDT',
        `'2' AS ContactStatus`,
        'NULL AS CloseReason',
        'fh.TransMedicalInstitutionCode AS TransferHospsCode',
        'NULL AS TransferHospsName',
        'NULL AS TransferHospsDT',
        'NULL AS ProcessUnit',
        'CONVERT(VARCHAR(10), fh.getCaseDate, 126) AS ModifyDT',
        'fh.ModifyUserName AS ModifyUser',
        'fh.Sex AS ChildSex',
        'fh.ID AS OldCaseId',
        'fh.GuardianScCode AS ContactIdno',
        `'' AS ChildBrDt`,
        `'0' AS caseType`,
        `'2' AS ContactStatusDesc`,
        `'' AS PriorityListId`,
        '1 AS Seq',
        'mi.Code AS KidsHopsCode',
        'mi.Title AS KidsHopsName',
        'users.DoctorCode AS KidsDoctorCode',
        'users.Name AS KidsDoctorName',
        `'2' AS CaseAcceptStatus`,
        'NULL AS StatusOther',
        `'0' AS CreatedByHealth`,
        `'2' AS CaseAcceptStatusDesc`,
        'fh.Name AS ChildName',
        'mi.City AS hosp_city_area_a',
        'mi.Country AS hosp_city_area_b'
      ])
      .where('fh.getCaseDate IS NOT NULL')
      .orderBy('fh.CreateDate', 'DESC');

    // 排除特定案件編號
    if (searchParams.OldCaseID) {
      query.andWhere('fh.ID != :OldCaseID', {
        OldCaseID: searchParams.OldCaseID
      });
    }

    // 母親身份證字號
    if (searchParams.Kidmontherid) {
      query.andWhere('fh.MotherScCode = :Kidmontherid', {
        Kidmontherid: searchParams.Kidmontherid,
      });
    }

    // 幼兒身份證字號
    if (searchParams.KidId) {
      query.andWhere('fh.ScCode = :KidId', {
        KidId: searchParams.KidId,
      });
    }

    // 是否為多胞胎
    if (searchParams.Parity) {
      query.andWhere('fh.MultipleBirths = :Parity', {
        Parity: searchParams.Parity,
      });
    }

    // 胎次
    if (searchParams.ParityNum != null && searchParams.ParityNum !== 0) {
      query.andWhere('CAST(ISNULL(fh.Fetus, 0) AS INT) = :ParityNum', {
        ParityNum: searchParams.ParityNum,
      });
    }

    // 醫院代碼
    if (searchParams.KidsHopsCode) {
      query.andWhere('mi.Code = :KidsHopsCode', {
        KidsHopsCode: searchParams.KidsHopsCode,
      });
    }

    // 醫生代碼
    if (searchParams.KidsDoctorCode) {
      query.andWhere('users.DoctorCode = :KidsDoctorCode', {
        KidsDoctorCode: searchParams.KidsDoctorCode,
      });
    }

    // 取得新系統資料
    const oldCaseResult = await query.getRawMany();

    // 返回解密後的舊資料和新資料
    return oldCaseResult;
  }

  // 分析新舊資料，找出需要處理的案子
  private async analyzeDailyData(
    UpdateCaseDataResult: any[]
  ) {
    // 案子分類
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

    const casesStatus1 = UpdateCaseDataResult.filter(newCase =>
      newCase.CaseStatus === '1' && new Date(newCase.CaseLastUpdated) < twoDaysAgo
    );
    const casesStatus3 = UpdateCaseDataResult.filter(newCase => newCase.CaseStatus === '3');

    const NextCases = [];
    const noNextCases = [];

    // 將狀態為'1'的清單分類
    casesStatus1.forEach(case1 => {
      // 找這個案件的下一個順位
      const nextCase = UpdateCaseDataResult.find(nextCase =>
        nextCase.Sno === case1.Sno &&
        nextCase.SEQ === case1.SEQ + 1 &&
        nextCase.CaseStatus === ''  // 確保是未處理的案件
      );

      if (nextCase) {
        // 如果找到下一順位且狀態為空，加入 NextCases
        NextCases.push(nextCase);
      } else {
        // 如果沒找到下一順位，把目前的案件加入 noNextCases
        noNextCases.push(case1);
      }
    });

    // 身分證加密後的清單
    const casesStatus3Encrypt = casesStatus3.map((item) => {
      return {
        ...item,
        MomIdno: item.MomIdno ? this.AES_Encrypt(item.MomIdno, 'CIli1h1||i!!l--d') : null,
        ChildIdno: item.ChildIdno ? this.AES_Encrypt(item.ChildIdno, 'CIli1h1||i!!l--d') : null,
        ContactIdno: item.ContactIdno ? this.AES_Encrypt(item.ContactIdno, 'CIli1h1||i!!l--d') : null,
      };
    });

    return {
      casesStatus1, //新系統狀態變更用
      casesStatus3, //舊系統資料比對用
      noNextCases, //無下一志願序Case
      NextCases, //下一志願序Case
      casesStatus3Encrypt, //ID加密
    };
  }

  // 針對資料做後續[狀態變更]和[發信通知]
  private async updateCaseStatuses(analyzedData: {
    casesStatus1: any[];
    casesStatus3: any[];
    noNextCases: any[];
    NextCases: any[];
    casesStatus3Encrypt: any[]
  }) {
    // 處理超過兩天沒動作的案件
    await this.handleStatus1Cases(analyzedData.casesStatus1);

    // 處理有下一志願序的案件
    await this.handleNextCases(analyzedData.NextCases);

    // 處理沒有下一志願序的案件
    await this.handleNoNextCases(analyzedData.noNextCases);

    // 處理加密案件
    await this.handleEncryptedCases(analyzedData.casesStatus3Encrypt);
  }

  private async handleStatus1Cases(cases: any[]) {
    if (cases.length === 0) return;

    try {
      await this.StatusChange(cases, '1', '4', '已超過2天未處理');
    } catch (error) {
      console.error('Status1 更新失敗:', error);
    }
  }

  private async handleNextCases(cases: any[]) {
    if (cases.length === 0) return;

    try {
      await this.StatusChange(cases, '1', '1', '');

      for (const caseItem of cases) {
        try {
          const listContent = [{
            ContacCaseNO: caseItem.ContacCaseNO,
            DoctorName: caseItem.KidsDoctorName
          }];

          await this.SendNotifyEmail({
            email: caseItem.KidsDoctorEmail,
            ContacCaseNO: caseItem.ContacCaseNO,
            UserType: 'FinishToHosp',
            HospName: null,
            ListContent: listContent,
            StartDate: null,
            EndDate: null,
          });
        } catch (error) {
          console.error(`案件 ${caseItem.ContacCaseNO} 郵件發送失敗:`, error);
        }
      }
    } catch (error) {
      console.error('NextCases 處理失敗:', error);
    }
  }

  private async handleNoNextCases(cases: any[]) {
    if (cases.length === 0) return;

    try {
      // 創建下一個案件
      await this.CreateNextCase(cases);

      // 獲取唯一的單位 ID
      const unitIds = [...new Set(cases.map(caseData => caseData.OrganSno))];

      try {
        // 查詢 email 清單
        const emailList = await this.findBureauEmail({ unit_id: unitIds });

        // 處理每個 email
        for (const emailData of emailList) {
          const relatedCase = cases.find(
            caseData => caseData.OrganSno === emailData.Unit_ID
          );

          if (relatedCase) {
            const listContent = [{
              ContacCaseNO: relatedCase.ContacCaseNO,
              ContactName: relatedCase.ContactName
            }];

            try {
              await this.SendNotifyEmail({
                email: emailData.Email,
                ContacCaseNO: null,
                UserType: 'NonAgreeToBureau',
                HospName: emailData.OrganName,
                ListContent: listContent,
                StartDate: null,
                EndDate: null,
              });
            } catch (error) {
              console.error(`發信失敗: ${emailData.Email}`, error);
            }
          }
        }
      } catch (error) {
        console.error("取得 Email 清單失敗:", error);
      }
    } catch (error) {
      console.error('noNextCases 處理失敗:', error);
    }
  }

  private async handleEncryptedCases(cases: any[]) {
    for (const caseItem of cases) {
      try {
        const searchParams = {
          Kidmontherid: caseItem.MomIdno,
          KidId: caseItem.ChildIdno,
          Parity: caseItem.Parity,
          ParityNum: caseItem.parity_num,
          OldCaseID: caseItem.OldCaseId
        };

        try {
          // 查詢舊案件資料
          const oldCaseData = await this.findOldCaseData(searchParams);
          const oldCaseResult = Array.isArray(oldCaseData) ? oldCaseData : [oldCaseData];

          // 檢查是否有匹配的舊案件
          const hasMatchingCase = oldCaseResult.some(oldCase => {
            if (caseItem.ChildIdno) {
              return caseItem.ChildIdno === oldCase.KidId;
            } else {
              return caseItem.KidsBD === oldCase.kidbirthdate;
            }
          });
          // const hasMatchingCase = oldCaseResult.some(oldCase => 
          //     caseItem.ChildIdno === oldCase.KidId
          // );

          if (hasMatchingCase) {
            // 檢查是否為相同醫師
            // const isMatchingDoctor = oldCaseResult.some(oldCase =>
            //     caseItem.KidsHopsCode === oldCase.KidsHopsCode &&
            //     caseItem.KidsDoctorCode === oldCase.KidsDoctorCode
            // );
            const matchingDoctors = oldCaseResult
              .filter(oldCase =>
                caseItem.KidsHopsCode === oldCase.KidsHopsCode &&
                caseItem.KidsDoctorCode === oldCase.KidsDoctorCode
              ) // 先篩選符合條件的資料
              .reduce((latest, current) =>
                new Date(current.ModifyDT) > new Date(latest.ModifyDT) ? current : latest
                , oldCaseResult[0]); // 取得 ModifyDT 最新的那筆資料

            if (matchingDoctors) {
              // 相同醫師案件處理
              await this.StatusChange([caseItem], '2', '2', '');
            } else {
              // 不同醫師案件處理
              await this.StatusChange([caseItem], '1', '6', '');

              // 發送郵件通知給家長
              await this.SendNotifyEmail({
                email: caseItem.ContactEmail,
                ContacCaseNO: caseItem.ContacCaseNO,
                UserType: 'NonPairToParent',
                HospName: caseItem.KidsHopsName,
                ListContent: null,
                StartDate: null,
                EndDate: null,
              });

              // 發送郵件通知給醫療院所
              await this.SendNotifyEmail({
                email: caseItem.KidsDoctorEmail,
                ContacCaseNO: caseItem.ContacCaseNO,
                UserType: 'NonPairToHosp',
                HospName: null,
                ListContent: null,
                StartDate: null,
                EndDate: null,
              });
            }
          }
        } catch (error) {
          console.error('查詢舊案件資料失敗:', error);
        }
      } catch (error) {
        console.error(`加密案件 ${caseItem.ContacCaseNO} 處理失敗:`, error);
      }
    }
  }

  // 狀態變更
  private async StatusChange(cases: any[], contactStatus: string, caseStatus: string, caseStatusOther: string) {
    try {
      // 直接遍歷案件進行更新，不等待完成
      cases.forEach(async (caseItem) => {
        try {
          const CaseAcceptListData: any = {
            VERSION: caseItem.CaseVersion + 1,
            LAST_UPDATED: new Date(),
            LAST_UPDATED_BY: 1,
            STATUS: caseStatus,
            STATUS_OTHER: caseStatusOther
          };

          // 更新 CaseAcceptList 表
          this.caseAcceptListRepository.update(
            {
              PRIORITY_LIST_ID: caseItem.PriorityListId,
              APPLY_JOIN_CONTACT_ID: caseItem.Sno,
            },
            {
              ...CaseAcceptListData,
            },
          ).catch(error => {
            console.error(`更新失敗: CaseAcceptList, PriorityListId: ${caseItem.PriorityListId}, Sno: ${caseItem.Sno}`, error);
          });

          const ApplyJoinContactData: any = {
            ModifyDT: new Date(),
            ContactStatus: contactStatus,
          };

          // 更新 ApplyJoinContact 表
          this.applyJoinContactRepository.update(
            {
              Sno: caseItem.Sno,
            },
            {
              ...ApplyJoinContactData,
            },
          ).catch(error => {
            console.error(`更新失敗: ApplyJoinContact, Sno: ${caseItem.PriorityListId}`, error);
          });

        } catch (innerError) {
          console.error(`處理案件時發生錯誤: ${JSON.stringify(caseItem)}`, innerError);
        }
      });
    } catch (error) {
      console.error('Process same doc cases error:', error);
      throw error;
    }
  }
  //#endregion


  //#region Weekly Jobs
  // 找出新系統一週內家長申請的案子
  private async findWeeklyApplyCase() {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0); // 設定為 7 天前 00:00:00

    const endOfYesterday = new Date();
    endOfYesterday.setDate(endOfYesterday.getDate());
    endOfYesterday.setHours(23, 59, 59, 999); // 設定為昨天 23:59:59

    // 找出新系統案子
    const query = this.applyJoinContactRepository
      .createQueryBuilder('apply')
      .leftJoin(
        'CASE_ACCEPT_LIST',
        'caseAccept',
        'apply.Sno = caseAccept.APPLY_JOIN_CONTACT_ID',
      )
      .leftJoin(
        'PRIORITY_LIST',
        'priority',
        'caseAccept.PRIORITY_LIST_ID = priority.PRIORITY_LIST_ID',
      )
      .leftJoinAndSelect(
        'CODE_DTL',
        'code',
        'apply.ContactStatus = code.CODE_NO AND code.CODE_ID = :codeId1',
        { codeId1: 'CONTACT_STATUS' },
      )
      .leftJoinAndSelect(
        'CODE_DTL',
        'code1',
        'caseAccept.STATUS = code1.CODE_NO AND code1.CODE_ID = :codeId2',
        { codeId2: 'CASE_ACCEPT_LIST_STATUS' },
      )
      .leftJoin(
        'HospitalOrgan',
        'HospitalO',
        'priority.KIDS_HOPS_CODE = HospitalO.OrganCode',
      )
      .leftJoin(
        'ACCOUNT',
        'account',
        'priority.KIDS_DOCTOR_CODE = account.USERNAME',
      )
      .leftJoin(
        'HospitalOrgan',
        'HealthBureau',
        'HospitalO.OrganCityCode = HealthBureau.OrganCityCode AND HealthBureau.OrganRole = :organRole',
        { organRole: '1' },
      )
      .leftJoin(
        'CityArea',
        'cityarea',
        'cityarea.AreaCode = apply.LivingAreaCode',
      )
      .select([
        'apply.Sno AS Sno',
        'apply.ContactName AS ContactName',
        'apply.ContactTel AS ContactTel',
        'apply.ContacteMail AS ContactEmail',
        'apply.ContacCaseNO AS ContacCaseNO',
        'apply.CaseVerifyCode AS CaseVerifyCode',
        'apply.KidsBD AS KidsBD',
        'apply.LivingCityCode AS LivingCityCode',
        'apply.LivingAreaCode AS LivingAreaCode',
        'apply.LivingAdressZip AS LivingAdressZip',
        'apply.LivingAdress AS LivingAdress',
        'cityarea.AreaName AS LivingAreaName',
        'apply.CreateDT AS CreateDT',
        'RTRIM(apply.ContactStatus) AS ContactStatus',
        'apply.CloseReason AS CloseReason',
        'apply.TransferHospsCode AS TransferHospsCode',
        'apply.TransferHospsName AS TransferHospsName',
        'apply.TransferHospsDT AS TransferHospsDT',
        'apply.ProcessUnit AS ProcessUnit',
        'apply.ModifyDT AS ModifyDT',
        'apply.ModifyUser AS ModifyUser',
        'TRIM(apply.parity) AS Parity',
        'apply.parity_num AS Parity_num',
        'apply.Relation AS Relation',
        'apply.RelationOther AS RelationOther',
        'apply.ChildName AS ChildName',
        'apply.ChildIdno AS ChildIdno',
        'apply.ChildSex AS ChildSex',
        'apply.ContactIdno AS ContactIdno',
        'apply.Nationality AS Nationality',
        'apply.NationalityOther AS NationalityOther',
        'apply.OldCaseId AS OldCaseId',
        'apply.MomIdno AS MomIdno',
        'code.CODE_DTL_DESC AS ContactStatusDesc',
        'caseAccept.VERSION AS CaseVersion',
        'caseAccept.LAST_UPDATED AS CaseLastUpdated',
        'caseAccept.STATUS AS CaseStatus',
        'code1.CODE_DTL_DESC AS StatusDesc',
        'caseAccept.STATUS_OTHER AS StatusOther',
        'priority.PRIORITY_LIST_ID AS PriorityListId',
        'priority.KIDS_HOPS_CODE AS KidsHopsCode',
        'priority.KIDS_HOPS_NAME AS KidsHopsName',
        'priority.KIDS_DOCTOR_CODE AS KidsDoctorCode',
        'priority.KIDS_DOCTOR_NAME AS KidsDoctorName',
        'account.EMAIL AS KidsDoctorEmail',
        'priority.SEQ AS SEQ',
        'HospitalO.OrganCityCode AS HospCityCode',
        'HospitalO.OrganAreaCode AS HospAreaCode',
        'HealthBureau.OrganSno AS OrganSno',
      ])
      .where('apply.CreateDT BETWEEN :startDate AND :endDate', {
        startDate: sevenDaysAgo,
        endDate: endOfYesterday
      })
      .orderBy('apply.ContacCaseNO', 'DESC');

    const result = await query.getRawMany();
    return result;
  }

  // 找出新系統一週內有變更的清單
  private async findWeeklyAllCases() {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0); // 設定為 7 天前 00:00:00

    const endOfYesterday = new Date();
    endOfYesterday.setDate(endOfYesterday.getDate());
    endOfYesterday.setHours(23, 59, 59, 999); // 設定為昨天 23:59:59

    // 找出新系統案子
    const query = this.applyJoinContactRepository
      .createQueryBuilder('apply')
      .leftJoin(
        'CASE_ACCEPT_LIST',
        'caseAccept',
        'apply.Sno = caseAccept.APPLY_JOIN_CONTACT_ID',
      )
      .leftJoin(
        'PRIORITY_LIST',
        'priority',
        'caseAccept.PRIORITY_LIST_ID = priority.PRIORITY_LIST_ID',
      )
      .leftJoinAndSelect(
        'CODE_DTL',
        'code',
        'apply.ContactStatus = code.CODE_NO AND code.CODE_ID = :codeId1',
        { codeId1: 'CONTACT_STATUS' },
      )
      .leftJoinAndSelect(
        'CODE_DTL',
        'code1',
        'caseAccept.STATUS = code1.CODE_NO AND code1.CODE_ID = :codeId2',
        { codeId2: 'CASE_ACCEPT_LIST_STATUS' },
      )
      .leftJoin(
        'HospitalOrgan',
        'HospitalO',
        'priority.KIDS_HOPS_CODE = HospitalO.OrganCode',
      )
      .leftJoin(
        'ACCOUNT',
        'account',
        'priority.KIDS_DOCTOR_CODE = account.USERNAME',
      )
      .leftJoin(
        'HospitalOrgan',
        'HealthBureau',
        'HospitalO.OrganCityCode = HealthBureau.OrganCityCode AND HealthBureau.OrganRole = :organRole',
        { organRole: '1' },
      )
      .leftJoin(
        'CityArea',
        'cityarea',
        'cityarea.AreaCode = apply.LivingAreaCode',
      )
      .select([
        'apply.Sno AS Sno',
        'apply.ContactName AS ContactName',
        'apply.ContactTel AS ContactTel',
        'apply.ContacteMail AS ContactEmail',
        'apply.ContacCaseNO AS ContacCaseNO',
        'apply.CaseVerifyCode AS CaseVerifyCode',
        'apply.KidsBD AS KidsBD',
        'apply.LivingCityCode AS LivingCityCode',
        'apply.LivingAreaCode AS LivingAreaCode',
        'apply.LivingAdressZip AS LivingAdressZip',
        'apply.LivingAdress AS LivingAdress',
        'cityarea.AreaName AS LivingAreaName',
        'apply.CreateDT AS CreateDT',
        'RTRIM(apply.ContactStatus) AS ContactStatus',
        'apply.CloseReason AS CloseReason',
        'apply.TransferHospsCode AS TransferHospsCode',
        'apply.TransferHospsName AS TransferHospsName',
        'apply.TransferHospsDT AS TransferHospsDT',
        'apply.ProcessUnit AS ProcessUnit',
        'apply.ModifyDT AS ModifyDT',
        'apply.ModifyUser AS ModifyUser',
        'TRIM(apply.parity) AS Parity',
        'apply.parity_num AS Parity_num',
        'apply.Relation AS Relation',
        'apply.RelationOther AS RelationOther',
        'apply.ChildName AS ChildName',
        'apply.ChildIdno AS ChildIdno',
        'apply.ChildSex AS ChildSex',
        'apply.ContactIdno AS ContactIdno',
        'apply.Nationality AS Nationality',
        'apply.NationalityOther AS NationalityOther',
        'apply.OldCaseId AS OldCaseId',
        'apply.MomIdno AS MomIdno',
        'code.CODE_DTL_DESC AS ContactStatusDesc',
        'caseAccept.VERSION AS CaseVersion',
        'caseAccept.LAST_UPDATED AS CaseLastUpdated',
        'caseAccept.STATUS AS CaseStatus',
        'code1.CODE_DTL_DESC AS StatusDesc',
        'caseAccept.STATUS_OTHER AS StatusOther',
        'priority.PRIORITY_LIST_ID AS PriorityListId',
        'priority.KIDS_HOPS_CODE AS KidsHopsCode',
        'priority.KIDS_HOPS_NAME AS KidsHopsName',
        'priority.KIDS_DOCTOR_CODE AS KidsDoctorCode',
        'priority.KIDS_DOCTOR_NAME AS KidsDoctorName',
        'account.EMAIL AS KidsDoctorEmail',
        'priority.SEQ AS SEQ',
        'HospitalO.OrganCityCode AS HospCityCode',
        'HospitalO.OrganAreaCode AS HospAreaCode',
        'HealthBureau.OrganSno AS OrganSno',
      ])
      .where('caseAccept.LAST_UPDATED BETWEEN :startDate AND :endDate', {
        startDate: sevenDaysAgo,
        endDate: endOfYesterday
      })
      .orderBy('ContacCaseNO', 'DESC');

    const result = await query.getRawMany();
    return result;
  }

  // 分析新舊資料，找出需要處理的案子
  private async analyzeWeeklyCases(
    WeeklyApplyCaseResult: any[],
    WeeklyAllCasesResult: any[]
  ) {
    // 找出一週內家長申請清單
    const weeklyCasesSeq1 = WeeklyApplyCaseResult.filter(newCase =>
      newCase.SEQ === 1
    );

    // 找出一週內醫療院所收案清單
    const weeklyAcceptCases = WeeklyAllCasesResult.filter(newCase =>
      newCase.CaseStatus === '3'
    );

    // 找出一週內醫療院所收案清單
    const weeklyRejectCases = WeeklyAllCasesResult.filter(newCase =>
      newCase.CaseStatus === '4'
    );

    // 找出一週內醫療院所收案清單
    const weeklyStoppedCases = WeeklyAllCasesResult.filter(newCase =>
      newCase.CaseStatus === '6'
    );

    return {
      weeklyCasesSeq1, //一週內家長申請案件
      weeklyAcceptCases, //一週內醫療院所收案案件
      weeklyRejectCases, //一週內醫療院所未能同意案件
      weeklyStoppedCases, //一週內收案院所不一致案件
    };
  }

  // 發送7日彙整資料
  private async sendWeeklyEmail(weeklyData: {
    weeklyCasesSeq1: any[];
    weeklyAcceptCases: any[];
    weeklyRejectCases: any[];
    weeklyStoppedCases: any[];
  }) {
    if (!weeklyData) return;

    try {
      // 獲取唯一的單位 ID
      const unitIds = [...new Set([
        ...(weeklyData.weeklyCasesSeq1?.map(caseData => caseData.OrganSno) || []),
        ...(weeklyData.weeklyAcceptCases?.map(caseData => caseData.OrganSno) || []),
        ...(weeklyData.weeklyRejectCases?.map(caseData => caseData.OrganSno) || []),
        ...(weeklyData.weeklyStoppedCases?.map(caseData => caseData.OrganSno) || [])
      ])];

      try {
        // 查詢 email 清單
        const emailList = await this.findBureauEmail({ unit_id: unitIds });

        const emailMap = new Map();

        // 遍歷 emailList，將相同 Unit_ID 的 email 資訊整理在一起
        emailList.forEach(item => {
          if (!emailMap.has(item.Unit_ID)) {
            // 如果這個 Unit_ID 還沒有資料，建立一個新陣列
            emailMap.set(item.Unit_ID, []);
          }
          // 將這筆 email 資訊加入對應的 Unit_ID 陣列中
          emailMap.get(item.Unit_ID).push({
            email: item.Email,
            organName: item.OrganName
          });
        });

        // 建立整合後的資料映射 (依 OrganSno 分組)
        const organDataMap = new Map();

        // 整合 weeklyCasesSeq1 資料
        weeklyData.weeklyCasesSeq1.sort((a, b) =>
          new Date(a.CreateDT).getTime() - new Date(b.CreateDT).getTime() //資料依照日期排序
        );

        weeklyData.weeklyCasesSeq1.forEach(caseData => {
          if (!organDataMap.has(caseData.OrganSno)) {
            organDataMap.set(caseData.OrganSno, []);
          }
          organDataMap.get(caseData.OrganSno).push({
            type: 'CaseSeq1',
            ContacCaseNO: caseData.ContacCaseNO,
            AreaName: caseData.LivingAreaName,
            ContactName: caseData.ContactName,
            HospName: caseData.KidsHopsName,
            ModifyDT: this.getFormattedDate(caseData.CreateDT)
          });
        });

        // 整合 weeklyAcceptCases 資料
        weeklyData.weeklyAcceptCases.sort((a, b) =>
          new Date(a.CaseLastUpdated).getTime() - new Date(b.CaseLastUpdated).getTime() //資料依照日期排序
        );

        weeklyData.weeklyAcceptCases.forEach(caseData => {
          if (!organDataMap.has(caseData.OrganSno)) {
            organDataMap.set(caseData.OrganSno, []);
          }
          organDataMap.get(caseData.OrganSno).push({
            type: 'AcceptCases',
            ContacCaseNO: caseData.ContacCaseNO,
            AreaName: caseData.LivingAreaName,
            ContactName: caseData.ContactName,
            HospName: caseData.KidsHopsName,
            ModifyDT: this.getFormattedDate(caseData.CaseLastUpdated)
          });
        });

        // 整合 weeklyRejectCases 資料
        weeklyData.weeklyRejectCases.sort((a, b) =>
          new Date(a.CaseLastUpdated).getTime() - new Date(b.CaseLastUpdated).getTime() //資料依照日期排序
        );

        weeklyData.weeklyRejectCases.forEach(caseData => {
          if (!organDataMap.has(caseData.OrganSno)) {
            organDataMap.set(caseData.OrganSno, []);
          }
          organDataMap.get(caseData.OrganSno).push({
            type: 'RejectCases',
            ContacCaseNO: caseData.ContacCaseNO,
            AreaName: caseData.LivingAreaName,
            ContactName: caseData.ContactName,
            HospName: caseData.KidsHopsName,
            ModifyDT: this.getFormattedDate(caseData.CaseLastUpdated),
            StatusOther: caseData.StatusOther
          });
        });

        // 整合 weeklyStoppedCases 資料
        weeklyData.weeklyStoppedCases.sort((a, b) =>
          new Date(a.CaseLastUpdated).getTime() - new Date(b.CaseLastUpdated).getTime() //資料依照日期排序
        );

        weeklyData.weeklyStoppedCases.forEach(caseData => {
          if (!organDataMap.has(caseData.OrganSno)) {
            organDataMap.set(caseData.OrganSno, []);
          }
          organDataMap.get(caseData.OrganSno).push({
            type: 'StoppedCases',
            ContacCaseNO: caseData.ContacCaseNO,
            AreaName: caseData.LivingAreaName,
            ContactName: caseData.ContactName,
            HospName: caseData.KidsHopsName,
            ModifyDT: this.getFormattedDate(caseData.CaseLastUpdated),
            StatusOther: caseData.StatusOther
          });
        });

        // 取得日期範圍
        const today = new Date();
        today.setDate(today.getDate());
        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setDate(today.getDate() - 7);

        const startDate = this.getFormattedDate(sevenDaysAgo);
        const endDate = this.getFormattedDate(today);

        // 發送整合後的通知信
        for (const [organSno, listContent] of organDataMap.entries()) {
          const emailInfoList = emailMap.get(organSno);
          if (emailInfoList) {
            // 對該 Unit_ID 的每個 email 都發送通知
            for (const emailInfo of emailInfoList) {
              try {
                await this.SendNotifyEmail({
                  email: emailInfo.email,
                  ContacCaseNO: null,
                  UserType: 'WeeklyToBureau',
                  HospName: emailInfo.organName,
                  ListContent: listContent,
                  StartDate: startDate,
                  EndDate: endDate,
                });
              } catch (error) {
                console.error(`發信失敗: ${emailInfo.email}`, error);
              }
            }
          }
        }
      } catch (error) {
        console.error("處理週報通知發信失敗:", error);
      }
    } catch (error) {
      console.error('noNextCases 處理失敗:', error);
    }
  }
  //#endregion

  //#region 個案資料匯入新DB
  // 個案資料匯入新DB
  async FormsHeadTransformOneByOne() {
    const batchSize = 1000;
    let lastId: string | null = null;

    // 新增：讀取 last_formshead_id.txt
    try {
      const txtPath = path.join(process.cwd(), 'last_formshead_id.txt');
      if (fs.existsSync(txtPath)) {
        const fileContent = fs.readFileSync(txtPath, { encoding: 'utf8' }).trim();
        if (fileContent) lastId = fileContent;
      }
    } catch (err) {
      console.error('讀取 last_formshead_id.txt 失敗:', err);
    }

    // 只查一次對照表
    const cityAreaList = await this.applyJoinContactRepository.query(`
    SELECT AreaType, AreaCode, AreaName FROM CityArea
  `);
    const organList = await this.hospitalOrganRepository.find({ select: ['OrganCode', 'OrganSno'] });
    const accountList = await this.accountRepository.find({ select: ['USERNAME', 'ACCOUNT_ID'] });

    const organCodeMap = new Map(organList.map(o => [o.OrganCode, o.OrganSno]));
    const accountNameMap = new Map(accountList.map(a => [a.USERNAME, a.ACCOUNT_ID]));

    // 一次撈出新DB已存在的所有ID，放記憶體比對
    // const existedRows = await this.kidsCaseBaseRepository
    //   .createQueryBuilder('kcb')
    //   .select(['kcb.ID'])
    //   .getRawMany();
    // const existedIds = new Set(existedRows.map(row => row.ID));

    while (true) {
      console.log('FormsHead lastId:' + lastId)
      // 步驟1：抓一批 FormsHead 資料
      let qb = this.formsHeadRepository
        .createQueryBuilder('fh')
        .leftJoin('MedicalInstitution', 'mi', 'fh.MID = mi.ID')
        .leftJoin('Users', 'o_users', 'fh.OwnerID = o_users.ID')
        .leftJoin('Users', 'm_users', 'fh.ModifyUserID = m_users.ID')
        .leftJoin('Users', 'c_users', 'fh.CreateUserID = c_users.ID')
        .select([
          'fh.ID AS ID',
          'fh.Name AS Name',
          'fh.BirthDay AS BirthDay',
          'fh.City AS City',
          'fh.Country AS Country',
          'fh.ZipCode AS ZipCode',
          'fh.Address AS Address',
          'fh.ContactName AS ContactName',
          'fh.ContactTel AS ContactTel',
          'fh.ContactTel2 AS ContactTel2',
          'fh.ContactEmail AS ContactEmail',
          'fh.ContactDirections AS ContactDirections',
          'fh.VisitDate AS VisitDate',
          'fh.IsOld AS IsOld',
          'fh.ScCode AS ScCode',
          'fh.CreateUserID AS CreateUserID',
          'fh.CreateDate AS CreateDate',
          'fh.CreateUserName AS CreateUserName',
          'fh.ModifyDate AS ModifyDate',
          'fh.ModifyUserName AS ModifyUserName',
          'fh.ModifyUserID AS ModifyUserID',
          'fh.OwnerID AS OwnerID',
          'fh.GetCaseDate AS GetCaseDate',
          'fh.GuardianScCode AS GuardianScCode',
          'fh.GuardianTypes AS GuardianTypes',
          'fh.GuardianScCode2 AS GuardianScCode2',
          'fh.GuardianTypes2 AS GuardianTypes2',
          'fh.DoctorMatchDate AS DoctorMatchDate',
          'fh.MID AS MID',
          'fh.GuardianOther AS GuardianOther',
          'fh.GuardianOther2 AS GuardianOther2',
          'fh.Review AS Review',
          'fh.ReviewChk1 AS ReviewChk1',
          'fh.ReviewChk2 AS ReviewChk2',
          'fh.ReviewChkOtherText AS ReviewChkOtherText',
          'fh.ReviewChk2OtherText AS ReviewChk2OtherText',
          'fh.Vaccination AS Vaccination',
          'fh.IsStoolCardUpload AS IsStoolCardUpload',
          'fh.Year AS Year',
          'fh.IsNeedOpen AS IsNeedOpen',
          'fh.Sex AS Sex',
          'CASE WHEN fh.FatherName = fh.ContactName THEN 1 ELSE 0 END AS isFDataSource',
          "CASE WHEN fh.FatherName IS NULL OR fh.FatherName = '' THEN 1 ELSE 0 END AS noFatherIdno",
          'fh.FDataSource AS FDataSource',
          'fh.FatherName AS FatherName',
          'fh.FatherScCode AS FatherScCode',
          'fh.FDirections AS FDirections',
          'CASE WHEN fh.MotherName = fh.ContactName THEN 1 ELSE 0 END AS isMDataSource',
          "CASE WHEN fh.MotherName IS NULL OR fh.MotherName = '' THEN 1 ELSE 0 END AS noMotherIdno",
          'fh.MDataSource AS MDataSource',
          'fh.MotherName AS MotherName',
          'fh.MotherScCode AS MotherScCode',
          'fh.MDirections AS MDirections',
          'fh.MultipleBirths AS MultipleBirths',
          "CASE WHEN fh.MultipleBirths = '1' THEN '0' ELSE fh.Fetus END AS Fetus",
          'fh.IsFail AS IsFail',
          'fh.IsRepating AS IsRepating',
          'fh.ErrMsg AS ErrMsg',
          'fh.OldID AS OldID',
          'fh.UserID AS UserID',
          'fh.ISPICKED AS ISPICKED',
          'fh.IsAccept AS IsAccept',
          'fh.ContactParent AS ContactParent',
          'fh.ContactParentMemo AS ContactParentMemo',
          'fh.CaseMemoForAreaSpec AS CaseMemoForAreaSpec',
          'fh.OwnerMedicalInstitution AS OwnerMedicalInstitution',
          'fh.IsAssign AS IsAssign',
          'fh.HID AS HID',
          'fh.TransMedicalInstitutionCode AS TransMedicalInstitutionCode',
          'fh.TransDoctorName AS TransDoctorName',
          "CASE WHEN fh.Types = '9' THEN '2' ELSE fh.Types END AS Types",
          'fh.Types_Sub AS Types_Sub',
          'fh.TypeSub6Group AS TypeSub6Group',
          'fh.contactTypes AS ContactTypes',
          "CASE WHEN fh.ScCode IS NULL OR fh.ScCode = '' THEN 1 ELSE 0 END AS NoId",
          'fh.ReviewChkOther AS ReviewChkOther',
          'fh.IsSystemChange AS IsSystemChange',
          '0 AS IsDel',
          'mi.Code AS MCode',
          'o_users.Account AS OwnerCode',
          'm_users.Account AS ModifyCode',
          'c_users.Account AS CreateCode'
        ])
        .orderBy('fh.ID', 'ASC')
        .limit(batchSize);

      if (lastId) {
        qb = qb.where('fh.ID > :lastId', { lastId });
      }

      const result = await qb.getRawMany();
      if (result.length === 0) break;

      for (const item of result) {
        // if (existedIds.has(item.ID)) {
        //   lastId = item.ID;
        //   continue; // 跳過已存在
        // }

        const res = await this.kidsCaseBaseRepository.findOne({
          where: {
            ID: item.ID
          }
        });

        if (!res) {
          const decrypted = {
            ...item,
            ScCode: item.ScCode ? this.AES_Decrypt(item.ScCode, 'CIli1h1||i!!l--d') : null,
            FatherScCode: item.FatherScCode ? this.AES_Decrypt(item.FatherScCode, 'CIli1h1||i!!l--d') : null,
            MotherScCode: item.MotherScCode ? this.AES_Decrypt(item.MotherScCode, 'CIli1h1||i!!l--d') : null,
            GuardianScCode: item.GuardianScCode ? this.AES_Decrypt(item.GuardianScCode, 'CIli1h1||i!!l--d') : null,
            GuardianScCode2: item.GuardianScCode2 ? this.AES_Decrypt(item.GuardianScCode2, 'CIli1h1||i!!l--d') : null,
          };

          const city = cityAreaList.find(area => area.AreaType === 'A' && area.AreaName === decrypted.City);
          let area;
          if (city) {
            area = cityAreaList.find(a =>
              a.AreaType === 'B' && a.AreaName === decrypted.Country && a.AreaCode.startsWith(city.AreaCode)
            );
          }

          const processedCase = {
            ...decrypted,
            City: city ? city.AreaCode : decrypted.City,
            Country: area ? area.AreaCode : decrypted.Country,
          };

          const mId = processedCase.MCode ? organCodeMap.get(processedCase.MCode) ?? null : null;
          const ownerId = processedCase.OwnerCode ? accountNameMap.get(processedCase.OwnerCode) ?? null : null;
          const modifyUserId = processedCase.ModifyCode ? accountNameMap.get(processedCase.ModifyCode) ?? null : null;
          const createUserId = processedCase.CreateCode ? accountNameMap.get(processedCase.CreateCode) ?? null : null;

          await this.kidsCaseBaseRepository.save({
            ...processedCase,
            MID: mId,
            OwnerID: ownerId,
            ModifyUserID: modifyUserId,
            CreateUserID: createUserId,
          });
        } else {
          // continue;
        }

        // existedIds.add(item.ID); // 寫入後同步加進 Set，避免重複
        lastId = item.ID; // 記錄最後一筆ID
      }
    }

    if (lastId) {
      try {
        const txtPath = path.join(process.cwd(), 'last_formshead_id.txt');
        fs.writeFileSync(txtPath, lastId, { encoding: 'utf8' });
      } catch (err) {
        console.error('寫入 lastId 到 txt 檔案失敗:', err);
      }
    }

    console.log('FormsHeadTransformOneByOne 全部轉換完成！');
  }
  async ChildsTransformOneByOne() {
    const batchSize = 1000;
    let lastId: string | null = null;

    // 讀取 last_Childs_id.txt
    try {
      const txtPath = path.join(process.cwd(), 'last_Childs_id.txt');
      if (fs.existsSync(txtPath)) {
        const fileContent = fs.readFileSync(txtPath, { encoding: 'utf8' }).trim();
        if (fileContent) lastId = fileContent;
      }
    } catch (err) {
      console.error('讀取 last_Childs_id.txt 失敗:', err);
    }

    // //只找一次對照表
    // const accountList = await this.accountRepository.find({ select: ['USERNAME', 'ACCOUNT_ID'] });

    // const accountNameMap = new Map(accountList.map(a => [a.USERNAME, a.ACCOUNT_ID]));
    // //找Childs的FormsHeadID
    // const existRows = await this.childsRepository
    //   .createQueryBuilder('cd')
    //   .select(['cd.ID'])
    //   .getMany();
    // const existedIDs = new Set(existRows.map(row => row.ID))

    // const formsHeadRows = await this.formsHeadRepository
    //   .createQueryBuilder('f')
    //   .select(['f.ID'])
    //   .getMany();
    // const formsHeadIDs = new Set(formsHeadRows.map(row => row.ID));

    while (true) {
      console.log('Childs lastId:' + lastId)
      let qb = this.oldchildsRepository
        .createQueryBuilder('c')
        .leftJoin('Users', 'm_users', 'c.ModifyUserID = m_users.ID')
        .leftJoin('FormsHead', 'f', 'c.PrincipalID = f.ID')
        .select([
          'c.ID as ID',
          'c.PrincipalID as PrincipalID',
          'c.CaseSource as CaseSource',
          'c.IsNationality as IsNationality',
          'c.Nationality as Nationality',
          'c.IsDisability as IsDisability',
          'c.IsIllnessCard as IsIllnessCard',
          'c.IllnessCard as IllnessCard',
          'c.Summary as Summary',
          'c.CaseEndDate as CaseEndDate',
          'c.CaseEndReason as CaseEndReason',
          'c.CaseEndSummary as CaseEndSummary',
          'c.CaseEndReasonDate as CaseEndReasonDate',
          'c.CreateDate as CreateDate',
          'c.ModifyDate as ModifyDate',
          'c.ModifyUserID as ModifyUserID',
          'c.ModifyUserName as ModifyUserName',
          'c.Disease as Disease',
          'c.DiseaseStartDate as DiseaseStartDate',
          'c.DiseaseEndDate as DiseaseEndDate',
          'c.lifelong as lifelong',
          'c.IfHighRiskPlan as IfHighRiskPlan',
          'c.oldID as oldID',
          'c.CaseSourceText as CaseSourceText',
          'c.CaseSourceText3 as CaseSourceText3',
          'c.CaseSourceText4 as CaseSourceText4',
          'c.CaseSourceText6 as CaseSourceText6',
          'm_users.Account as ModifyCode'
        ])
        .orderBy('c.ID', 'ASC')
        .limit(batchSize);
      if (lastId) {
        qb = qb.where('c.ID > :lastId', { lastId });
      }

      const result = await qb.getRawMany();
      if (result.length === 0) break;

      for (const item of result) {
        // //檢查是否有重複c.ID
        // if (existedIDs.has(item.ID)) {
        //   lastId = item.ID;
        //   continue;
        // }
        // //檢查FormsHead裡面是否有這筆個案資料
        // if (!formsHeadIDs.has(item.PrincipalID)) {
        //   lastId = item.ID;
        //   continue;
        // }
        //如果有ID + PrincipalID
        const res = await this.childsRepository.findOne({
          where: {
            ID: item.ID,
            PrincipalID: item.PrincipalID
          }
        })

        if (!res) {
          const processedCase = {
            ...item
          };

          await this.childsRepository.save({
            ...processedCase,
            ID: item.ID,
            PrincipalID: item.PrincipalID,
          })
        } else {
          // lastId = item.ID;
          // continue;
        }

        lastId = item.ID;
      }

    }

    if (lastId) {
      try {
        const txtPath = path.join(process.cwd(), 'last_Childs_id.txt');
        fs.writeFileSync(txtPath, lastId, { encoding: 'utf8' });
      } catch (err) {
        console.error('寫入 lastId 到 txt 檔案失敗:', err);
      }
    }

    console.log('ChildsTransformOneByOne 全部轉換完成！');
  }
  async ReferralTransforOneByOne() {
    const batchSize = 1000;
    let lastId: string | null = null;

    // 讀取 last_Referral_id.txt
    try {
      const txtPath = path.join(process.cwd(), 'last_Referral_id.txt');
      if (fs.existsSync(txtPath)) {
        const fileContent = fs.readFileSync(txtPath, { encoding: 'utf8' }).trim();
        if (fileContent) lastId = fileContent;
      }
    } catch (err) {
      console.error('讀取 last_Referral_id.txt 失敗:', err);
    }

    //找Referral的FormsHeadID
    // const existRows = await this.referralRepsoitory
    //   .createQueryBuilder('r')
    //   .select(['r.ID'])
    //   .getMany();
    // const existIDs = new Set(existRows.map(row => row.ID));

    while (true) {
      console.log('Referral lastId:' + lastId)
      let qb = this.oldreferralRepository
        .createQueryBuilder('r')
        .leftJoin('FormsHead', 'f', 'r.PrincipalID = f.ID')
        .select([
          'r.ID as ID',
          'r.PrincipalID as PrincipalID',
          'r.ToothMI as ToothMI',
          'r.ToothExcuteDate as ToothExcuteDate',
          'r.CheckJaundice1 as CheckJaundice1',
          'r.CheckJaundice1Txt as CheckJaundice1Txt',
          'r.Jaundice1ExcuteDate as Jaundice1ExcuteDate',
          'r.CheckJaundice2 as CheckJaundice2',
          'r.Jaundice2ExcuteDate as Jaundice2ExcuteDate',
          'r.CheckJaundice3 as CheckJaundice3',
          'r.CheckJaundice3Txt as CheckJaundice3Txt',
          'r.Jaundice3ExcuteDate as Jaundice3ExcuteDate',
          'r.SDExcuteDate as SDExcuteDate',
          'r.HighRisk as HighRisk',
          'r.Negligence as Negligence',
          'r.ReportNum as ReportNum',
          'r.SuspectedExcuteDate as SuspectedExcuteDate',
          'r.CreateDate as CreateDate',
          'r.CheckJaundice2Txt as CheckJaundice2Txt',
          'r.CheckJaundice4 as CheckJaundice4',
          'r.Jaundice4ExcuteDate as Jaundice4ExcuteDate',
          'r.JaundiceExcuteDate as JaundiceExcuteDate',
          'r.DBil as DBil',
          'r.DTBil as DTBil',
          'r.SelfDetection as SelfDetection',
          'r.ToothMemo as ToothMemo',
          'r.JaundiceMemo as JaundiceMemo',
          'r.SDMemo as SDMemo',
          'r.SuspectedMemo as SuspectedMemo',
        ])
        .orderBy('r.ID', 'ASC')
        .limit(batchSize);
      if (lastId) {
        qb = qb.where('r.ID > :lastId', { lastId });
      }

      const result = await qb.getRawMany();
      if (result.length === 0) break;

      for (const item of result) {
        // if (existIDs.has(item.PrincipalID)) {
        //   lastId = item.ID;
        //   continue;
        // }
        //找到ID比對
        const res = await this.referralRepsoitory.findOne({
          where: {
            ID: item.ID,
            PrincipalID: item.PrincipalID
          }
        })
        //如果沒有則儲存
        if (!res) {
          const processedCase = {
            ...item
          };

          await this.referralRepsoitory.save({
            ...processedCase,
            PrincipalID: item.PrincipalID,
          })
        }
        lastId = item.ID;
      }
    }
    if (lastId) {
      try {
        const txtPath = path.join(process.cwd(), 'last_Referral_id.txt');
        fs.writeFileSync(txtPath, lastId, { encoding: 'utf8' });
      } catch (err) {
        console.error('寫入 lastId 到 txt 檔案失敗:', err);
      }
    }
    console.log('ReferralTransforOneByOne 全部轉換完成！');
  }
  //圖片
  async Module_FileTransforOneByOne() {
    const batchSize = 1000;
    let lastId: string | null = null;

    // 讀取 last_Module_File_id.txt
    try {
      const txtPath = path.join(process.cwd(), 'last_Module_File_id.txt');
      if (fs.existsSync(txtPath)) {
        const fileContent = fs.readFileSync(txtPath, { encoding: 'utf8' }).trim();
        if (fileContent) lastId = fileContent;
      }
    } catch (err) {
      console.error('讀取 last_Module_File_id.txt 失敗:', err);
    }

    while (true) {
      console.log('Module_File lastId:' + lastId)
      let qb = this.oldmoduleRepository
        .createQueryBuilder('m')
        .leftJoin('FormsHead', 'f', 'm.ItemID = f.ID')
        .select([
          'm.ID as ID',
          'm.ItemID as ItemID',
          'm.FileDescription as FileDescription',
          'm.FileName as FileName',
          'm.WebControlID as WebControlID',
          'm.FileSize as FileSize',
          'm.CreateDate as CreateDate',
          'm.Sort as Sort',
          'm.WebID as WebID',
        ])
        .orderBy('m.ID', 'ASC')
        .limit(batchSize);

      if (lastId) {
        qb = qb.where('m.ID > :lastId', { lastId });
      }

      const result = await qb.getRawMany();
      if (result.length === 0) break;

      for (const item of result) {

        //找到ID比對
        const res = await this.modulefileRepsoitory.findOne({
          where: {
            ID: item.ID
          }
        });

        //如果沒有則儲存
        if (!res) {
          //內容
          const processedCase = {
            ...item,
          }

          await this.modulefileRepsoitory.save({
            ...processedCase
          });

        } else {
          // continue;
        }

        lastId = item.ID
      }
    }
    if (lastId) {
      try {
        const txtPath = path.join(process.cwd(), 'last_Module_File_id.txt');
        fs.writeFileSync(txtPath, lastId, { encoding: 'utf8' });
      } catch (err) {
        console.error('寫入 lastId 到 txt 檔案失敗:', err);
      }
    }

    console.log('Module_FileTransforOneByOne 全部轉換完成！')
  }
  async ModuleImageTransforOneByOne() {
    const batchSize = 1000;
    let lastId: string | null = null;

    // 讀取 last_ModuleImage_id.txt
    try {
      const txtPath = path.join(process.cwd(), 'last_ModuleImage_id.txt');
      if (fs.existsSync(txtPath)) {
        const fileContent = fs.readFileSync(txtPath, { encoding: 'utf8' }).trim();
        if (fileContent) lastId = fileContent;
      }
    } catch (err) {
      console.error('讀取 last_ModuleImage_id.txt 失敗:', err);
    }

    while (true) {
      console.log('ModuleImage lastId:' + lastId)
      let qb = this.oldmoduleimageRepository
        .createQueryBuilder('mi')
        .leftJoin('FormsHead', 'f', 'mi.ItemID = f.ID')
        .select([
          'mi.ID as ID',
          'mi.ItemID as ItemID',
          'mi.ImageDescription as ImageDescription',
          'mi.ImageName as ImageName',
          'mi.ImageSummary as ImageSummary',
          'mi.LinkURL as LinkURL',
          'mi.WebControlID as WebControlID',
          'mi.CreateDate as CreateDate',
          'mi.Sort as Sort',
        ])
        .orderBy('mi.ID', 'ASC')
        .limit(batchSize);
      if (lastId) {
        qb = qb.where('mi.ID > :lastId', { lastId });
      }

      const result = await qb.getRawMany();
      if (result.length === 0) break;

      for (const item of result) {

        //找到ID比對
        const res = await this.modulefileRepsoitory.findOne({
          where: {
            ID: item.ID
          }
        });

        //如果沒有則儲存
        if (!res) {
          //內容
          const processedCase = {
            ...item,
          }

          //存到Module_Image
          await this.moduleimageRepsoitory.save({
            ...processedCase
          });

        } else {
          // continue;
        }
        lastId = item.ID
      }
    }
    if (lastId) {
      try {
        const txtPath = path.join(process.cwd(), 'last_ModuleImage_id.txt');
        fs.writeFileSync(txtPath, lastId, { encoding: 'utf8' });
      } catch (err) {
        console.error('寫入 lastId 到 txt 檔案失敗:', err);
      }
    }
    console.log('Module_ImageTransforOneByOne 全部轉換完成！')
  }
  async HomeCareTransforOneByOne() {
    const batchSize = 1000;
    let lastId: string | null = null;

    try {
      const txtPath = path.join(process.cwd(), 'last_HomeCare_id.txt');
      if (fs.existsSync(txtPath)) {
        const fileContent = fs.readFileSync(txtPath, { encoding: 'utf8' }).trim();
        if (fileContent) lastId = fileContent;
      }
    } catch (err) {
      console.error('讀取 last_HomeCare_id.txt 失敗:', err);
    }

    //轉換MID
    const organList = await this.hospitalOrganRepository.find({ select: ['OrganCode', 'OrganSno'] });
    const organCodeMap = new Map(organList.map(o => [o.OrganCode, o.OrganSno]));

    while (true) {
      console.log('HomeCare lastId:' + lastId)
      let qb = this.oldhomecareRepository
        .createQueryBuilder('h')
        .leftJoin('MedicalInstitution', 'mi', 'h.MID = mi.ID')
        .leftJoin('FormsHead', 'f', 'h.PrincipalID = f.ID')
        .select([
          'h.ID as ID',
          'h.PrincipalID as PrincipalID',
          'h.Subject as Subject',
          'h.Method as Method',
          'h.ExcuteDate as ExcuteDate',
          'h.CreateDate as CreateDate',
          'h.Sort as Sort',
          'h.QID as QID',
          'h.MID as MID',
          'h.Development as Development',
          'h.Nutrition as Nutrition',
          'h.Behavior as Behavior',
          'h.ParentChild as ParentChild',
          'h.Safety as Safety',
          'h.DevelopmentTxt as DevelopmentTxt',
          'h.NutritionTxt as NutritionTxt',
          'h.BehaviorTxt as BehaviorTxt',
          'h.ParentChildTxt as ParentChildTxt',
          'h.SafetyTxt as SafetyTxt',
          'mi.Code AS MCode',
        ])
        .orderBy('h.ID', 'ASC')
        .limit(batchSize);
      if (lastId) {
        qb = qb.where('h.ID > :lastId', { lastId });
      }

      const result = await qb.getRawMany();
      if (result.length === 0) break;

      for (const item of result) {

        //找到ID比對
        const res = await this.homecareRepsoitory.findOne({
          where: {
            ID: item.ID
          }
        });

        //如果沒有則儲存
        if (!res) {
          //內容
          const processedCase = {
            ...item,
          }

          const mId = processedCase.MID ? organCodeMap.get(processedCase.MID) ?? null : null;

          //存到HomeCare
          await this.homecareRepsoitory.save({
            ...processedCase,
            IsDel: 0,
            MID: mId,
          });

        } else {
          // continue;
        }
        lastId = item.ID
      }
    }
    if (lastId) {
      try {
        const txtPath = path.join(process.cwd(), 'last_HomeCare_id.txt');
        fs.writeFileSync(txtPath, lastId, { encoding: 'utf8' });
      } catch (err) {
        console.error('寫入 lastId 到 txt 檔案失敗:', err);
      }
    }
    console.log('HomeCareTransforOneByOne 全部轉換完成！');
  }
  async ChildCareRecordsTransforOneByOne() {
    const batchSize = 1000;
    let lastId: string | null = null;

    // 讀取 last_ChildCareRecords_id.txt
    try {
      const txtPath = path.join(process.cwd(), 'last_ChildCareRecords_id.txt');
      if (fs.existsSync(txtPath)) {
        const fileContent = fs.readFileSync(txtPath, { encoding: 'utf8' }).trim();
        if (fileContent) lastId = fileContent;
      }
    } catch (err) {
      console.error('讀取 last_ChildCareRecords_id.txt 失敗:', err);
    }

    //轉換MID、account、
    const organList = await this.hospitalOrganRepository.find({ select: ['OrganCode', 'OrganSno'] });
    const accountList = await this.accountRepository.find({ select: ['USERNAME', 'ACCOUNT_ID'] });
    const organCodeMap = new Map(organList.map(o => [o.OrganCode, o.OrganSno]));
    const accountNameMap = new Map(accountList.map(a => [a.USERNAME, a.ACCOUNT_ID]));

    while (true) {
      console.log('ChildCareRecords lastId:' + lastId)
      let qb = this.oldchildcarerecordsRepository
        .createQueryBuilder('ccr')
        .leftJoin('MedicalInstitution', 'mi', 'ccr.MID = mi.ID')
        .leftJoin('FormsHead', 'f', 'ccr.FormsHeadID = f.ID')
        .leftJoin('Users', 'o_users', 'ccr.OwnerID = o_users.ID')
        .leftJoin('Users', 'u_users', 'ccr.CreateUserID = u_users.ID')
        .select([
          'ccr.ID as ID',
          'ccr.FormsHeadID as FormsHeadID',
          'ccr.OwnerID as OwnerID',
          'ccr.MID as MID',
          'ccr.ManagementDate as ManagementDate',
          'ccr.ManagementMethod as ManagementMethod',
          'ccr.OtherDescription as OtherDescription',
          'ccr.Remarks as Remarks',
          'ccr.CreateUserID as CreateUserID',
          'ccr.CreateDate as CreateDate',
          'ccr.ModifyUserID as ModifyUserID',
          'ccr.ModifyDate as ModifyDate',
          'mi.Code AS MCode',
          'o_users.Account AS OwnerCode',
          'u_users.Account AS CreateCode',
        ])
        .orderBy('ccr.ID', 'ASC')
        .limit(batchSize);
      if (lastId) {
        qb = qb.where('ccr.ID > :lastId', { lastId });
      }

      const result = await qb.getRawMany();
      if (result.length === 0) break;

      for (const item of result) {

        //找到ID比對
        const res = await this.homecareRepsoitory.findOne({
          where: {
            ID: item.ID
          }
        });

        //如果沒有則儲存
        if (!res) {
          //內容
          const processedCase = {
            ...item,
          }

          const mId = processedCase.MID ? organCodeMap.get(processedCase.MID) ?? null : null;
          const ownerId = processedCase.OwnerCode ? accountNameMap.get(processedCase.OwnerCode) ?? null : null;
          const modifyUserId = processedCase.ModifyCode ? accountNameMap.get(processedCase.ModifyCode) ?? null : null;
          const createUserId = processedCase.CreateCode ? accountNameMap.get(processedCase.CreateCode) ?? 0 : null;  //如果沒有帳號先塞0


          //存到HomeCare
          await this.childcarerecordsRepsoitory.save({
            ...processedCase,
            IsDel: 0,
            MID: mId,
            OwnerID: ownerId,
            ModifyUserID: modifyUserId,
            CreateUserID: createUserId,
          });

        } else {
          // continue;
        }
        lastId = item.ID
      }
    }
    if (lastId) {
      try {
        const txtPath = path.join(process.cwd(), 'last_ChildCareRecords_id.txt');
        fs.writeFileSync(txtPath, lastId, { encoding: 'utf8' });
      } catch (err) {
        console.error('寫入 lastId 到 txt 檔案失敗:', err);
      }
    }
    console.log('ChildCareRecordsTransforOneByOne 全部轉換完成！');
  };
  async QuestionMatchTranforOneByOne() {
    const batchSize = 1000;
    let lastId: string | null = null;

    // 讀取 last_QuestionMatch_id.txt
    try {
      const txtPath = path.join(process.cwd(), 'last_QuestionMatch_id.txt');
      if (fs.existsSync(txtPath)) {
        const fileContent = fs.readFileSync(txtPath, { encoding: 'utf8' }).trim();
        if (fileContent) lastId = fileContent;
      }
    } catch (err) {
      console.error('讀取 last_QuestionMatch_id.txt 失敗:', err);
    }

    while (true) {
      console.log('QuestionMatch lastId:' + lastId)
      let qb = this.oldquestionmatchRepository
        .createQueryBuilder('qm')
        .leftJoin('FormsHead', 'f', 'qm.UserID = f.ID')
        .select([
          'qm.ID as ID',
          'qm.UserID as UserID',
          'qm.QID as QID',
          'qm.Answer as Answer',
          'qm.CreateDate as CreateDate',
          'qm.IsLock as IsLock',
          'qm.VisitDate as VisitDate',
          'qm.QTypes as QTypes',
          'qm.NotApplicableText as NotApplicableText',
          'qm.Distance as Distance',
          'qm.DistanceMemo as DistanceMemo',
          '0 as IsDel'
        ])
        .orderBy('qm.ID', 'ASC')
        .limit(batchSize);
      if (lastId) {
        qb = qb.where('qm.ID > :lastId', { lastId });
      }

      const result = await qb.getRawMany();
      if (result.length === 0) break;

      for (const item of result) {

        //找到ID比對
        const res = await this.homecareRepsoitory.findOne({
          where: {
            ID: item.ID
          }
        });

        //如果沒有則儲存
        if (!res) {
          //內容
          const processedCase = {
            ...item,
          }
          //存到HomeCare
          await this.questionmatchRepsoitory.save({
            ...processedCase,
          });

        } else {
          // continue;
        }
        lastId = item.ID
      }
    }
    if (lastId) {
      try {
        const txtPath = path.join(process.cwd(), 'last_QuestionMatch_id.txt');
        fs.writeFileSync(txtPath, lastId, { encoding: 'utf8' });
      } catch (err) {
        console.error('寫入 lastId 到 txt 檔案失敗:', err);
      }
    }
    console.log('QuestionMatchTranforOneByOne 全部轉換完成！');
  };
  // async FormsHeadTransformOneByOne() {
  //   const batchSize = 1000;
  //   let lastId: string | null = null;

  //   // 只查一次對照表
  //   const cityAreaList = await this.applyJoinContactRepository.query(`
  //   SELECT AreaType, AreaCode, AreaName FROM CityArea
  // `);
  //   const organList = await this.hospitalOrganRepository.find({ select: ['OrganCode', 'OrganSno'] });
  //   const accountList = await this.accountRepository.find({ select: ['USERNAME', 'ACCOUNT_ID'] });

  //   const organCodeMap = new Map(organList.map(o => [o.OrganCode, o.OrganSno]));
  //   const accountNameMap = new Map(accountList.map(a => [a.USERNAME, a.ACCOUNT_ID]));

  //   while (true) {
  //     let qb = this.formsHeadRepository
  //       .createQueryBuilder('fh')
  //       .leftJoin('MedicalInstitution', 'mi', 'fh.MID = mi.ID')
  //       .leftJoin('Users', 'o_users', 'fh.OwnerID = o_users.ID')
  //       .leftJoin('Users', 'm_users', 'fh.ModifyUserID = m_users.ID')
  //       .leftJoin('Users', 'c_users', 'fh.CreateUserID = c_users.ID')
  //       .select([
  //         'fh.ID AS ID',
  //         'fh.Name AS Name',
  //         'fh.BirthDay AS BirthDay',
  //         'fh.City AS City',
  //         'fh.Country AS Country',
  //         'fh.ZipCode AS ZipCode',
  //         'fh.Address AS Address',
  //         'fh.ContactName AS ContactName',
  //         'fh.ContactTel AS ContactTel',
  //         'fh.ContactTel2 AS ContactTel2',
  //         'fh.ContactEmail AS ContactEmail',
  //         'fh.ContactDirections AS ContactDirections',
  //         'fh.VisitDate AS VisitDate',
  //         'fh.IsOld AS IsOld',
  //         'fh.ScCode AS ScCode',
  //         'fh.CreateUserID AS CreateUserID',
  //         'fh.CreateDate AS CreateDate',
  //         'fh.CreateUserName AS CreateUserName',
  //         'fh.ModifyDate AS ModifyDate',
  //         'fh.ModifyUserName AS ModifyUserName',
  //         'fh.ModifyUserID AS ModifyUserID',
  //         'fh.OwnerID AS OwnerID',
  //         'fh.GetCaseDate AS GetCaseDate',
  //         'fh.GuardianScCode AS GuardianScCode',
  //         'fh.GuardianTypes AS GuardianTypes',
  //         'fh.GuardianScCode2 AS GuardianScCode2',
  //         'fh.GuardianTypes2 AS GuardianTypes2',
  //         'fh.DoctorMatchDate AS DoctorMatchDate',
  //         'fh.MID AS MID',
  //         'fh.GuardianOther AS GuardianOther',
  //         'fh.GuardianOther2 AS GuardianOther2',
  //         'fh.Review AS Review',
  //         'fh.ReviewChk1 AS ReviewChk1',
  //         'fh.ReviewChk2 AS ReviewChk2',
  //         'fh.ReviewChkOtherText AS ReviewChkOtherText',
  //         'fh.ReviewChk2OtherText AS ReviewChk2OtherText',
  //         'fh.Vaccination AS Vaccination',
  //         'fh.IsStoolCardUpload AS IsStoolCardUpload',
  //         'fh.Year AS Year',
  //         'fh.IsNeedOpen AS IsNeedOpen',
  //         'fh.Sex AS Sex',
  //         'CASE WHEN fh.FatherName = fh.ContactName THEN 1 ELSE 0 END AS isFDataSource',
  //         "CASE WHEN fh.FatherName IS NULL OR fh.FatherName = '' THEN 1 ELSE 0 END AS noFatherIdno",
  //         'fh.FDataSource AS FDataSource',
  //         'fh.FatherName AS FatherName',
  //         'fh.FatherScCode AS FatherScCode',
  //         'fh.FDirections AS FDirections',
  //         'CASE WHEN fh.MotherName = fh.ContactName THEN 1 ELSE 0 END AS isMDataSource',
  //         "CASE WHEN fh.MotherName IS NULL OR fh.MotherName = '' THEN 1 ELSE 0 END AS noMotherIdno",
  //         'fh.MDataSource AS MDataSource',
  //         'fh.MotherName AS MotherName',
  //         'fh.MotherScCode AS MotherScCode',
  //         'fh.MDirections AS MDirections',
  //         'fh.MultipleBirths AS MultipleBirths',
  //         "CASE WHEN fh.MultipleBirths = '1' THEN '0' ELSE fh.Fetus END AS Fetus",
  //         'fh.IsFail AS IsFail',
  //         'fh.IsRepating AS IsRepating',
  //         'fh.ErrMsg AS ErrMsg',
  //         'fh.OldID AS OldID',
  //         'fh.UserID AS UserID',
  //         'fh.ISPICKED AS ISPICKED',
  //         'fh.IsAccept AS IsAccept',
  //         'fh.ContactParent AS ContactParent',
  //         'fh.ContactParentMemo AS ContactParentMemo',
  //         'fh.CaseMemoForAreaSpec AS CaseMemoForAreaSpec',
  //         'fh.OwnerMedicalInstitution AS OwnerMedicalInstitution',
  //         'fh.IsAssign AS IsAssign',
  //         'fh.HID AS HID',
  //         'fh.TransMedicalInstitutionCode AS TransMedicalInstitutionCode',
  //         'fh.TransDoctorName AS TransDoctorName',
  //         "CASE WHEN fh.Types = '9' THEN '2' ELSE fh.Types END AS Types",
  //         'fh.Types_Sub AS Types_Sub',
  //         'fh.TypeSub6Group AS TypeSub6Group',
  //         'fh.contactTypes AS ContactTypes',
  //         "CASE WHEN fh.ScCode IS NULL OR fh.ScCode = '' THEN 1 ELSE 0 END AS NoId",
  //         'fh.ReviewChkOther AS ReviewChkOther',
  //         'fh.IsSystemChange AS IsSystemChange',
  //         '0 AS IsDel',
  //         'mi.Code AS MCode',
  //         'o_users.Account AS OwnerCode',
  //         'm_users.Account AS ModifyCode',
  //         'c_users.Account AS CreateCode'
  //       ])
  //       // .where('fh.ID = :id', { id: '3FFC53BA-08F3-496E-AE69-49B01AC5A011' });
  //       .orderBy('fh.ID', 'ASC')
  //       .take(batchSize);

  //     if (lastId) {
  //       qb = qb.where('fh.ID > :lastId', { lastId });
  //     }

  //     const result = await qb.getRawMany();
  //     if (result.length === 0) break;

  //     for (const item of result) {
  //       const decrypted = {
  //         ...item,
  //         ScCode: item.ScCode ? this.AES_Decrypt(item.ScCode, 'CIli1h1||i!!l--d') : null,
  //         FatherScCode: item.FatherScCode ? this.AES_Decrypt(item.FatherScCode, 'CIli1h1||i!!l--d') : null,
  //         MotherScCode: item.MotherScCode ? this.AES_Decrypt(item.MotherScCode, 'CIli1h1||i!!l--d') : null,
  //         GuardianScCode: item.GuardianScCode ? this.AES_Decrypt(item.GuardianScCode, 'CIli1h1||i!!l--d') : null,
  //         GuardianScCode2: item.GuardianScCode2 ? this.AES_Decrypt(item.GuardianScCode2, 'CIli1h1||i!!l--d') : null,
  //       };

  //       const city = cityAreaList.find(area => area.AreaType === 'A' && area.AreaName === decrypted.City);
  //       let area;
  //       if (city) {
  //         area = cityAreaList.find(a =>
  //           a.AreaType === 'B' && a.AreaName === decrypted.Country && a.AreaCode.startsWith(city.AreaCode)
  //         );
  //       }

  //       const processedCase = {
  //         ...decrypted,
  //         City: city ? city.AreaCode : decrypted.City,
  //         Country: area ? area.AreaCode : decrypted.Country,
  //       };

  //       const mId = processedCase.MCode ? organCodeMap.get(processedCase.MCode) ?? null : null;
  //       const ownerId = processedCase.OwnerCode ? accountNameMap.get(processedCase.OwnerCode) ?? null : null;
  //       const modifyUserId = processedCase.ModifyCode ? accountNameMap.get(processedCase.ModifyCode) ?? null : null;
  //       const createUserId = processedCase.CreateCode ? accountNameMap.get(processedCase.CreateCode) ?? null : null;

  //       await this.kidsCaseBaseRepository.save({
  //         ...processedCase,
  //         MID: mId,
  //         OwnerID: ownerId,
  //         ModifyUserID: modifyUserId,
  //         CreateUserID: createUserId,
  //       });

  //       lastId = item.ID; // 這裡要每次記錄最後一筆的ID，不然下批會漏資料
  //     }
  //   }
  //   console.log('FormsHeadTransformOneByOne 全部轉換完成！');
  // }
  //
  //#endregion

  //#region Other Functions
  // 找出衛生局人員Email清單
  private async findBureauEmail(searchParams: any) {
    const query = this.accountRepository
      .createQueryBuilder('account')
      .leftJoin(
        'HospitalOrgan',
        'hospitalorgan',
        'account.UNIT_ID = hospitalorgan.OrganSno',
      )
      .select([
        'account.account_id AS Account_ID',
        'account.username AS UserName',
        'account.c_Name AS C_Name',
        'account.email AS Email',
        'account.unit_id AS Unit_ID',
        'hospitalorgan.OrganName AS OrganName'
      ]);

    if (searchParams.username) {
      query.andWhere('account.username = :username', {
        username: searchParams.username,
      });
    }

    if (searchParams.unit_id) {
      if (Array.isArray(searchParams.unit_id)) {
        query.andWhere('account.unit_id IN (:...unitIds)', {
          unitIds: searchParams.unit_id,
        });
      } else {
        query.andWhere('account.unit_id = :unit_id', {
          unit_id: searchParams.unit_id,
        });
      }
    }

    const result = await query.getRawMany();
    return result;
  }

  // 創建新案子，避免重複 SEQ=4 案件
  private async CreateNextCase(cases: any[]) {
    try {
      for (const caseItem of cases) {
        try {
          const existing = await this.PriorityListRepository.findOne({
            where: {
              APPLY_JOIN_CONTACT_ID: caseItem.Sno,
              SEQ: 4,
            },
          });

          if (existing) {
            console.log(`略過重複案件: APPLY_JOIN_CONTACT_ID=${caseItem.Sno}, SEQ=4`);
            continue;
          }

          const priorityListData: any = {
            VERSION: 1,
            CREATED_BY: 1,
            DATE_CREATED: new Date(),
            LAST_UPDATED_BY: 1,
            LAST_UPDATED: new Date(),
            APPLY_JOIN_CONTACT_ID: caseItem.Sno,
            SEQ: 4,
          };

          const savedPriorityList = await this.PriorityListRepository.save(priorityListData);

          const caseAcceptListData: any = {
            VERSION: 1,
            CREATED_BY: 1,
            DATE_CREATED: new Date(),
            LAST_UPDATED_BY: 1,
            LAST_UPDATED: new Date(),
            APPLY_JOIN_CONTACT_ID: savedPriorityList.APPLY_JOIN_CONTACT_ID,
            PRIORITY_LIST_ID: savedPriorityList.PRIORITY_LIST_ID,
            STATUS: '5',
            STATUS_OTHER: null,
            CREATED_BY_HEALTH: false,
          };

          await this.caseAcceptListRepository.save(caseAcceptListData);
        } catch (innerError) {
          console.error(`處理案件時發生錯誤: ${JSON.stringify(caseItem)}`, innerError);
        }
      }
    } catch (error) {
      console.error('CreateNextCase 發生例外:', error);
      throw error;
    }
  }

  // 加密函數(OldDB)
  private AES_Encrypt(plainText: string, GoldKey: string): string {
    let encryptedText = '';
    try {
      const key = crypto
        .createHash('sha256')
        .update(GoldKey, 'utf8')
        .digest();
      const iv = crypto.createHash('md5').update(GoldKey, 'utf8').digest();
      const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
      let encrypted = cipher.update(plainText, 'utf8');
      encrypted = Buffer.concat([encrypted, cipher.final()]);
      encryptedText = encrypted.toString('base64');
    } catch (err) {
      console.error('加密失敗:', err);
    }
    return encryptedText;
  }

  // 解密函數(OldDB)
  private AES_Decrypt(Contant: string, GoldKey: string): string {
    let Decrypt_Word = '';
    try {
      const key = crypto
        .createHash('sha256')
        .update(GoldKey, 'utf8')
        .digest();
      const iv = crypto.createHash('md5').update(GoldKey, 'utf8').digest();
      const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
      const dataBuffer = Buffer.from(Contant, 'base64');
      let decrypted = decipher.update(dataBuffer);
      decrypted = Buffer.concat([decrypted, decipher.final()]);
      Decrypt_Word = decrypted.toString('utf8');
    } catch (err) {
      console.error('解密失敗:', err);
    }
    return Decrypt_Word;

  }

  private getFormattedDate(date: Date | null): string {
    if (!date || isNaN(date.getTime())) {
      console.error("getFormattedDate() 收到無效的日期:", date);
      return ""; // 或者丟出錯誤 throw new Error("Invalid date")
    }
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}/${month}/${day}`;
  }

  // 發送通知信
  async SendNotifyEmail(params: {
    email: string;
    ContacCaseNO: string;
    UserType: string;
    HospName: string;
    ListContent: any[],
    StartDate: string;
    EndDate: string;
  }) {
    const {
      email,
      ContacCaseNO,
      UserType,
      HospName,
      ListContent,
      StartDate,
      EndDate,
    } = params;

    try {
      await this.verificationService.sendEmail(
        email,
        ContacCaseNO,
        UserType,
        HospName,
        ListContent,
        StartDate,
        EndDate,
      );
    } catch (error) {
      console.error('發送通知信件失敗:', error);
      throw error;
    }
  }

  async notifyAdminTaskExecuted(hostname: string) {
    const now = new Date();
    const dateString = now.toLocaleDateString('zh-TW');
    const timeString = now.toLocaleTimeString('zh-TW');

    await this.SendNotifyEmail({
      email: 'nick30208@gmail.com',
      ContacCaseNO: '',
      UserType: 'CustomNotify',
      HospName: '',
      ListContent: [
        {
          subject: '每日排程成功通知',
          html: `<p>✅ 主機：${hostname}，任務已於 ${dateString} ${timeString} 執行完成</p>`
        },
      ],
      StartDate: dateString,
      EndDate: dateString,
    });
  }
  //#endregion

  //#region learning

  // 課程列表
  async syncCourseList(): Promise<void> {
    const host = elearning_url_api;
    const key = elearning_key;
    const url_course = `${host}/courses/list?key=${key}`;

    try {
      // 呼叫遠端 API 取得課程清單
      const response = await lastValueFrom(this.httpService.get(url_course));
      const courseList = response.data?.courses || [];

      for (const course of courseList) {
        // 1. upsert 課程主題
        const courseEntity = await this.qSCourseELearningRepository.findOne({
          where: { ELCode: Number(course.id) },
        });

        const courseData: Partial<QSCourseELearning> = {
          ELCode: Number(course.id),
          ELName: course.name,
          ELURL: course.courseHomeUrl,
          IsEnable: course.visible === 'true' ? true : false,
          ModifyUserID: 0,
        };

        if (courseEntity) {
          await this.qSCourseELearningRepository.update(courseEntity.CESNO, {
            ...courseData,
            ModifyDT: new Date(),
          });
        } else {
          await this.qSCourseELearningRepository.save({
            ...courseData,
            CreateUserID: 0,
          });
        }

        // 2. upsert 課程清單（section）
        if (Array.isArray(course.sections)) {
          for (const section of course.sections) {
            if (!section.name) continue;
            if (!Array.isArray(section.videos) || section.videos.length === 0) continue;

            const ELSCode = Number(section.id);
            const ELSName = section.name;
            const ELSURL = course.coursePageUrl + section.videos[0].videoPageId;
            const ELSPart = section.sectionParts;
            const ELSIsEnable = section.visible === 'true' ? true : false;

            // 處理 quiz、feedback、pdf/toolkits
            let quizze = '';
            let feedback = '';
            let pdf = '';
            let tooklits = '';
            let pdfName = '';

            if (Array.isArray(section.quizzes) && section.quizzes.length > 0) {
              quizze = course.quizUrl + section.quizzes[0].quizId;
            }
            if (Array.isArray(section.feedbacks) && section.feedbacks.length > 0) {
              feedback = course.feedbackUrl + section.feedbacks[0].feedbackId;
            }
            if (Array.isArray(section.pdfs) && section.pdfs.length > 0) {
              pdfName = section.pdfs[0].pdfPageName;
              if (pdfName !== '課程教材') {
                tooklits = course.pdfUrl + section.pdfs[0].pdfPageId;
              } else {
                pdf = course.pdfUrl + section.pdfs[0].pdfPageId;
              }
            }

            const sectionEntity = await this.qSCourseELearningSectionRepository.findOne({
              where: { ELSCode },
            });

            const sectionData: Partial<QSCourseELearningSection> = {
              ELCode: Number(course.id),
              ELSCode,
              ELSName,
              ELSURL,
              ELSPart,
              PdfURL: pdf,
              QuizzeURL: quizze,
              FeedbackURL: feedback,
              ToolkitsURL: tooklits,
              IsEnable: ELSIsEnable,
              ModifyUserID: 0,
            };

            if (sectionEntity) {
              await this.qSCourseELearningSectionRepository.update(sectionEntity.CESSNO, {
                ...sectionData,
                ModifyDT: new Date(),
              });
            } else {
              await this.qSCourseELearningSectionRepository.save({
                ...sectionData,
                CreateUserID: 0,
              });
            }
          }
        }
      }
    } catch (error) {
      console.error('同步課程清單失敗:', error);
      throw error;
    }
  }

  /**
   * 同步 e-Learning 上課紀錄
   * @param startDate 格式 yyyy/MM/dd HH:mm:ss
   * @param endDate 格式 yyyy/MM/dd HH:mm:ss
   */
  async syncLearningRecord(startDate: string, endDate: string): Promise<void> {
    const host = elearning_url_api;
    const key = elearning_key;
    const url = `${host}/completions/list?key=${key}&startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`;

    try {
      const response = await lastValueFrom(this.httpService.get(url));
      const completions = response.data?.completions || [];

      for (const record of completions) {
        const PersonID = (record.userId || '').toUpperCase().trim();
        const ELSPart = record.part;
        const ELSCode = record.sectionId;
        const FinishedDate = record.completedAt ? new Date(record.completedAt) : null;

        // 身分證長度檢查
        if (PersonID.length !== 10) {
          // 可加 log
          continue;
        }

        // 檢查是否已存在
        const exist = await this.learningRecordRepository.findOne({
          where: {
            PersonID,
            ELSCode: Number(ELSCode),
            ELSPart: Number(ELSPart),
            FinishedDate,
          },
        });

        if (!exist) {
          // 新增
          const newRecord = this.learningRecordRepository.create({
            PersonID,
            ELSCode: Number(ELSCode),
            ELSPart: Number(ELSPart),
            FinishedDate,
            CreateUserID: 0,
            ModifyUserID: 0,
          });
          await this.learningRecordRepository.save(newRecord);
        }
        // 若要 log 可在這裡加
      }
    } catch (error) {
      console.error('同步上課紀錄失敗:', error);
      throw error;
    }
  }

  /**
   * 同步 e-Learning 測驗成績
   * @param startDate 格式 yyyy/MM/dd HH:mm:ss
   * @param endDate 格式 yyyy/MM/dd HH:mm:ss
   */
  async syncLearningScore(startDate: string, endDate: string): Promise<void> {
    const host = elearning_url_api;
    const key = elearning_key;
    const url = `${host}/grades/list?key=${key}`;
    const param = `startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`;

    try {
      // 以 POST 方式送出參數
      const response = await lastValueFrom(
        this.httpService.post(url, param, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        })
      );
      const courses = response.data?.courses || [];

      for (const course of courses) {
        const courseId = course.id;
        // const courseName = course.name;
        const quizzes = course.quizzes || [];

        // 更新課程 Quiz 數量
        await this.qSCourseELearningRepository.update(
          { ELCode: Number(courseId) },
          { QuizCount: quizzes.length }
        );

        for (const quiz of quizzes) {
          const quizId = quiz.id;
          const ELCode = Number(quiz.courseId);
          const ELSCode = Number(quiz.sectionId);
          const quizSection = quiz.section;
          const quizName = quiz.name;
          const passGrade = quiz.passGrade ? Number(quiz.passGrade) : null;
          const grades = quiz.grade || [];

          for (const grade of grades) {
            const PersonID = (grade.idNumber || '').trim();
            const Score = grade.grade != null ? Number(grade.grade) : null;
            const IsPass = grade.passed === true;
            const ExamDate = grade.finished ? new Date(grade.finished) : null;

            if (PersonID.length !== 10) {
              // 身分證長度錯誤略過
              continue;
            }

            // 查詢是否已存在
            const exist = await this.learningScoreRepository.findOne({
              where: {
                PersonID,
                ELCode,
                ELSCode,
                QuizCode: Number(quizId),
                ExamDate,
              },
            });

            const scoreData: Partial<QSLearningScore> = {
              PersonID,
              ELCode,
              ELSCode,
              QuizCode: Number(quizId),
              QuizName: `${quizSection}[${quizName}]`,
              Score,
              ExamDate,
              PassScore: passGrade,
              IsPass,
              ModifyUserID: 0,
            };

            if (!exist) {
              // 新增
              await this.learningScoreRepository.save({
                ...scoreData,
                CreateUserID: 0,
              });
            } else {
              // 更新
              await this.learningScoreRepository.update(exist.ScoreSNO, scoreData);
            }
          }
        }
      }
    } catch (error) {
      console.error('同步測驗成績失敗:', error);
      throw error;
    }
  }

  //#endregion

  //#region sftp fetch files 0 22 * * *
  // 低出生體重兒
  async fetchLBWInfant(): Promise<void> {
    const sftp_obj = this.commonService.get('sftp');
    const LBWInfant_obj = sftp_obj['LBWInfant'];

    const start = LBWInfant_obj.start;
    if (!start) return;

    const sftp = new SftpClient();
    const config = {
      host: LBWInfant_obj.host,
      port: LBWInfant_obj.port,
      username: LBWInfant_obj.username,
      password: LBWInfant_obj.password,
    };
    const remoteDir = `/${LBWInfant_obj.remoteDir}`;

    const today = new Date();
    const folderName = `${today.getFullYear()}${(today.getMonth() + 1).toString().padStart(2, '0')}${today.getDate().toString().padStart(2, '0')}`;
    const localDir = `./${LBWInfant_obj.localDir}/${folderName}`;
    const fileNamePrefix = '幼兒專責醫師制度計畫'; // 只處理這個前綴的檔案

    try {
      // 確保本機目錄存在
      if (!fs.existsSync(localDir)) {
        fs.mkdirSync(localDir, { recursive: true });
      }

      await sftp.connect(config);

      // 取得遠端目錄檔案清單
      const fileList = await sftp.list(remoteDir);

      // 取得今天的起訖時間
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const startTimestamp = today.getTime(); // 秒
      const endTimestamp = startTimestamp + 86400000;   // 毫秒

      console.log('fetchLBWInfant startTimestamp:' + startTimestamp)
      console.log('fetchLBWInfant endTimestamp:' + endTimestamp)

      const downloadedFiles: string[] = [];

      for (const file of fileList) {
        // file.modifyTime 單位為毫秒
        console.log(file.name + ' > modifyTime:' + file.modifyTime)
        if (
          file.name.startsWith(fileNamePrefix) && //只抓符合檔案名稱開頭的檔案
          file.modifyTime >= startTimestamp && file.modifyTime < endTimestamp) {
          const remotePath = `${remoteDir}/${file.name}`;
          const localPath = `${localDir}/${file.name}`;
          await sftp.fastGet(remotePath, localPath);
          downloadedFiles.push(file.name);
          console.log(`已下載: ${file.name}`);
        }
      }

      // 讀取檔案並且寫入到DB
      for (const file of downloadedFiles.filter(f => f.endsWith('.xlsx'))) {
        const filePath = path.join(localDir, file);
        const workbook = XLSX.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

        const parseDate = (val: any) => {
          if (!val) return null;
          if (val instanceof Date) return val;
          // 支援 "2025-06-22" 或 "06/22/2025 04:44:39"
          const d = new Date(val);
          return isNaN(d.getTime()) ? null : d;
        };

        for (const row of rows) {
          await this.LBWInfantRepository.save({
            CaseSno: row['CaseSno'],
            CaseStatus: row['CaseStatus'],
            CloseDate: parseDate(row['CloseDate']),
            CloseNote: row['CloseNote'],
            CaseName: row['CaseName'],
            NBSex: row['NBSex'],
            NBBirth: parseDate(row['NBBirth']),
            P3_Pp8: row['P3_Pp8'],
            M_Name: row['M_Name'],
            Caregiver_ID_1: row['Caregiver_ID_1'],
            NBHostID: row['NBHostID'],
            NowHospID: row['NowHospID'],
            P3_Track1: row['P3_Track1'],
            PhoneName_1: row['PhoneName_1'],
            Phone_1: row['Phone_1'],
            County_H_1: row['County_H_1'],
            Address_H_1: row['Address_H_1'],
            County_1: row['County_1'],
            Address_1: row['Address_1'],
            P3_Nb2: row['P3_Nb2'],
            P3_Nb3: row['P3_Nb3'] ? parseFloat(row['P3_Nb3']) : null,
            P3_Nb4: row['P3_Nb4'] ? parseFloat(row['P3_Nb4']) : null,
            P3_Nb7: row['P3_Nb7'] ? parseInt(row['P3_Nb7']) : null,
            P3_Nb8: parseDate(row['P3_Nb8']),
            P3_Nb9: row['P3_Nb9'],
            P3_Nb10: row['P3_Nb10'],
            P3_Nb11: row['P3_Nb11'],
            CreateDT: parseDate(row['CreateDT']),
          });
        }
        console.log(file + ': 寫入DB成功');
      }

    } catch (err) {
      console.error('SFTP 抓檔與更新失敗:', err);
    } finally {
      sftp.end();
    }
  }
  // 出生通報
  async fetchBirthNotification(): Promise<void> {
    const sftp_obj = this.commonService.get('sftp');
    const BirthNotification_obj = sftp_obj['BirthNotification'];

    const start = BirthNotification_obj.start;
    if (!start) return;

    const sftp = new SftpClient();
    const config = {
      host: BirthNotification_obj.host,
      port: BirthNotification_obj.port,
      username: BirthNotification_obj.username,
      password: BirthNotification_obj.password,
    };
    const remoteDir = `/${BirthNotification_obj.remoteDir}`;

    const today = new Date();
    const folderName = `${today.getFullYear()}${(today.getMonth() + 1).toString().padStart(2, '0')}${today.getDate().toString().padStart(2, '0')}`;
    const localDir = `./${BirthNotification_obj.localDir}/${folderName}`;

    try {
      // 確保本機目錄存在
      if (!fs.existsSync(localDir)) {
        fs.mkdirSync(localDir, { recursive: true });
      }

      await sftp.connect(config);

      // 取得遠端目錄檔案清單
      const fileList = await sftp.list(remoteDir);

      // 取得今天的起訖時間
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const startTimestamp = today.getTime() / 1000; // 秒
      const endTimestamp = startTimestamp + 86400;   // 秒

      console.log('fetchBirthNotification startTimestamp:' + startTimestamp)
      console.log('fetchBirthNotification endTimestamp:' + endTimestamp)

      const downloadedFiles: string[] = [];

      for (const file of fileList) {
        // file.modifyTime 單位為秒
        console.log(file.name + ' > modifyTime:' + file.modifyTime)
        if (file.modifyTime >= startTimestamp && file.modifyTime < endTimestamp) {
          const remotePath = `${remoteDir}/${file.name}`;
          const localPath = `${localDir}/${file.name}`;
          await sftp.fastGet(remotePath, localPath);
          downloadedFiles.push(file.name);
          console.log(`已下載: ${file.name}`);
        }
      }

      // 讀取檔案並且寫入到DB
      for (const file of downloadedFiles.filter(f => f.endsWith('.json'))) {
        const filePath = path.join(localDir, file);
        // 讀取 JSON 檔案
        const fileContent = fs.readFileSync(filePath, 'utf8');
        let rows: any[] = [];
        try {
          const temps = JSON.parse(fileContent);
          rows = temps.data;
        } catch (err) {
          console.error(`解析 JSON 檔案失敗: ${filePath}`, err);
          continue;
        }

        const parseDate = (val: any) => {
          if (!val) return null;
          if (val instanceof Date) return val;
          // 支援 "2025-06-22" 或 "06/22/2025 04:44:39"
          const d = new Date(val);
          return isNaN(d.getTime()) ? null : d;
        };

        for (const row of rows) {
          await this.BirthNotificationRepository.save({
            BUCODE: row['BUCODE'],
            NBBIRTHPLACE: row['NBBIRTHPLACE'],
            NBBIRTHADDRNAME: row['NBBIRTHADDRNAME'],
            NBHOSTID: row['NBHOSTID'],
            HOSTNAME: row['HOSTNAME'],
            NBADDRNAME: row['NBADDRNAME'],
            NBLIVENAME: row['NBLIVENAME'],
            NBMOLITEL: row['NBMOLITEL'],
            NBHOMETEL: row['NBHOMETEL'],
            NBMOTHERNAME: row['NBMOTHERNAME'],
            NBMID: row['NBMID'],
            NBFAID: row['NBFAID'],
            NBBIRTHDAY: parseDate(row['NBBIRTHDAY']),
            NBSEX: row['NBSEX'],
            NBTI: row['NBTI'],
            NBTI_SU: row['NBTI_SU'],
          });
        }

        console.log(file + ': 寫入DB成功');
      }

    } catch (err) {
      console.error('SFTP 抓檔與更新失敗:', err);
    } finally {
      sftp.end();
    }
  }
  // 預防保健
  async fetchPreventiveCare(): Promise<void> {
    const sftp_obj = this.commonService.get('sftp');
    const PreventiveCare_obj = sftp_obj['PreventiveCare'];

    const start = PreventiveCare_obj.start;
    if (!start) return;

    const sftp = new SftpClient();
    const config = {
      host: PreventiveCare_obj.host,
      port: PreventiveCare_obj.port,
      username: PreventiveCare_obj.username,
      password: PreventiveCare_obj.password,
    };
    const remoteDir = `/${PreventiveCare_obj.remoteDir}`;

    const today = new Date();
    const folderName = `${today.getFullYear()}${(today.getMonth() + 1).toString().padStart(2, '0')}${today.getDate().toString().padStart(2, '0')}`;
    const localDir = `./${PreventiveCare_obj.localDir}/${folderName}`;
    const fileNamePrefix = '兒童預防保健'; // 只處理這個前綴的檔案

    try {
      // 確保本機目錄存在
      if (!fs.existsSync(localDir)) {
        fs.mkdirSync(localDir, { recursive: true });
      }

      await sftp.connect(config);

      // 取得遠端目錄檔案清單
      const fileList = await sftp.list(remoteDir);

      // 取得今天的起訖時間
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const startTimestamp = today.getTime(); // 秒
      const endTimestamp = startTimestamp + 86400000;   // 毫秒

      console.log('fetchPreventiveCare startTimestamp:' + startTimestamp)
      console.log('fetchPreventiveCare endTimestamp:' + endTimestamp)

      // const downloadedFiles: string[] = ['兒童預防保健1次_20250815010032.xlsx', '兒童預防保健2次_20250815010034.xlsx', '兒童預防保健3次_20250815010037.xlsx', '兒童預防保健4次_20250815010039.xlsx', '兒童預防保健5次_20250815010022.xlsx', '兒童預防保健6次_20250815010041.xlsx'];
      const downloadedFiles: string[] = [];
      for (const file of fileList) {
        // file.modifyTime 單位為毫秒
        console.log(file.name + ' > modifyTime:' + file.modifyTime)

        if (
          file.name.startsWith(fileNamePrefix) && //只抓檔案名稱開頭是 兒童預防保健
          file.modifyTime >= startTimestamp && file.modifyTime < endTimestamp) { // 只抓當天的資料
          const remotePath = `${remoteDir}/${file.name}`;
          const localPath = `${localDir}/${file.name}`;
          await sftp.fastGet(remotePath, localPath);
          downloadedFiles.push(file.name);
          console.log(`已下載: ${file.name}`);
        }
      }

      // 讀取檔案並且寫入到DB
      // 嘗試解析值
      const normalizeValue = (val: any) => {
        if (val === '') return null;
        if (val instanceof Date) return val;

        if (typeof val === 'string') {
          // 嘗試轉日期
          if (val.includes('/')) {
            const d = new Date(val);
            if (!isNaN(d.getTime())) return d;
          }
        }
        return val;
      };

      for (const file of downloadedFiles.filter(f => f.endsWith('.xlsx'))) {
        const filePath = path.join(localDir, file);
        const workbook = XLSX.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

        const isFifth = file.includes('5次'); // 判斷是否為「第5次」
        if (file.includes('7次')) continue; // 判斷是否為「第7次」是的話 直接跳過

        const targetRepo: any = isFifth ? this.T_CHMSSDATARepository : this.T_ReferralDataRepository;

        for (const row of rows) {
          const entityObj: Record<string, any> = {};
          for (const [k, v] of Object.entries(row)) {
            entityObj[k] = normalizeValue(v);
          }

          // 如果是要寫入 T_ReferralDataRepository ID FuncDate Birthday PersonalID Name 不能是null, 如果是null直接跳過
          if (!isFifth) {
            const requiredFields = ['ID', 'FuncDate', 'Birthday', 'PersonalID', 'Name'];
            const invalid = requiredFields.some(f => {
              const val = entityObj[f];
              if (val === null || val === undefined || val === '') return true;
              return false;
            });
            if (invalid) {
              console.log('略過一筆資料(必要欄位缺失) 檔案:' + entityObj.ID);
              continue;
            }
          }

          await targetRepo.save(entityObj);
        }
        console.log(file + ': 寫入DB成功');
      }

    } catch (err) {
      console.error('SFTP 抓檔與更新失敗:', err);
    } finally {
      sftp.end();
    }
  }
  //#endregion
}
