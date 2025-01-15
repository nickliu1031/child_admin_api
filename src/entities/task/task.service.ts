import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApplyJoinContact } from '../applyjoincontact/apply-join-contact.entity';
import { PriorityList } from '../PriorityList/priority-list.entity';
import { CaseAcceptList } from '../caseAcceptList/case-accept-list.entity';
import { FormsHead } from '../old_db/entity/formshead.entity';
import { VerificationService } from '../verification/verification.service';
import * as crypto from 'crypto';

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(FormsHead, 'oldConnection')
    private formsHeadRepository: Repository<FormsHead>,
    @InjectRepository(ApplyJoinContact)
    private readonly applyJoinContactRepository: Repository<ApplyJoinContact>,
    @InjectRepository(PriorityList)
    private PriorityListRepository: Repository<PriorityList>,
    @InjectRepository(CaseAcceptList)
    private caseAcceptListRepository: Repository<CaseAcceptList>,
    private readonly verificationService: VerificationService,
  ) {}

  async search() {
    try {
      // 1. 取得資料
      const UpdateCaseDataResult = await this.findUpdateCaseData();
      
      // 2. 分析資料
      const analyzedData = await this.analyzeCaseData(UpdateCaseDataResult);
      
      // 3. 更新資料
      await this.updateCaseStatuses(analyzedData);

      return analyzedData;
    } catch (error) {
      console.error('Search error:', error);
      throw error;
    }
  }

  // 找出舊系統案子
  private async findOldCaseData(searchParams: any) {
    const query = this.formsHeadRepository
    .createQueryBuilder('fh')
    .leftJoin('Child', 'c', 'fh.ID = c.PrincipalID')
    .leftJoin('MedicalInstitution', 'mi', 'fh.MID = mi.ID')
    .leftJoin(
      'medicalInstitutionMatch',
      'mim',
      'fh.MID = mim.MID AND fh.OwnerID = mim.UserID'
    )
    .leftJoin('Users', 'users', 'mim.UserID = users.ID')
    .select([
      `'' AS Sno`,
      'fh.ID AS ContacCaseNO',
      'fh.contactTypes AS Contactrelation',
      'fh.ContactName',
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

  // 找出新系統資料
  private async findNewCaseData(searchParams: { ContacCaseNO: string, SEQ: number }) {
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
      'HealthBureau.OrganContactEmail AS HealthBureauEmail',
    ])
    .orderBy('ContacCaseNO', 'DESC');

    // 案件編號
    if (searchParams.ContacCaseNO) {
      query.andWhere('apply.ContacCaseNO = :ContacCaseNO', {
        ContacCaseNO: searchParams.ContacCaseNO,
      });
    }

    // 志願序
    if (searchParams.SEQ) {
      query.andWhere('priority.SEQ = :SEQ', {
        SEQ: searchParams.SEQ,
      });
    }
    
    const result = await query.getRawMany();
    return result;
  }

  // 找出新系統超過2天未動作的案子 & 狀態1 狀態3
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
      'HealthBureau.OrganContactEmail AS HealthBureauEmail',
    ])
    .where('caseAccept.STATUS IN (:...statuses)', { statuses: ['1', '3', ''] })
    .andWhere('caseAccept.LAST_UPDATED < :twoDaysAgo', { twoDaysAgo: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) })
    .orderBy('ContacCaseNO', 'DESC');
    
    const result = await query.getRawMany();
    return result;
  }

  // 分析新舊資料，找出需要處理的案子
  private async analyzeCaseData(UpdateCaseDataResult: any[]) {
    // 案子分類
    const casesStatus1 = UpdateCaseDataResult.filter(newCase => newCase.CaseStatus === '1');
    const casesStatus3 = UpdateCaseDataResult.filter(newCase => newCase.CaseStatus === '3');

    const NextCases = [];
    const noNextCases = [];

    // 對每個回圈 status '1' 的案件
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
      casesStatus3Encrypt //ID加密
    };
  }

  // 針對資料做後續[狀態變更]和[發信通知]
  private async updateCaseStatuses(analyzedData: {
    casesStatus1: any[];
    casesStatus3: any[];
    noNextCases: any[];
    NextCases: any[];
    casesStatus3Encrypt: any[];
  }) {
    // 更新案例狀態的邏輯
    const updates = [];

    // 處理超過兩天沒有動作的案子
    if (analyzedData.casesStatus1.length > 0) {
      updates.push(this.StatusChange(analyzedData.casesStatus1, '1', '4', '已超過2天未處理'));
    }

    // 處理超過兩天沒有動作，並且有下一個志願序的案件
    if (analyzedData.NextCases.length > 0) {
      updates.push(this.StatusChange(analyzedData.NextCases, '1', '1', ''));
    
      // 處理每一筆資料的發信通知
      const nextCasesEmailPromises = analyzedData.NextCases.map(async (caseItem) => {
        await this.SendNotifyEmail({
          email: caseItem.KidsDoctorEmail,
          ContacCaseNO: caseItem.ContacCaseNO,
          UserType: 'FinishToHosp', //2.醫療院所
          HospName: null,
          ListContent: null,
          StartDate: null,
          EndDate: null,
          AppointmentListContent: null,
          SuccessListContent: null,
          PenddingListContent: null,
          NotPairListContent: null,
        });
      });
    
      // 將發信任務加入更新佇列
      updates.push(Promise.all(nextCasesEmailPromises));
    }

    // 處理超過兩天沒有動作，並且沒有下一個志願序的案件
    if (analyzedData.noNextCases.length > 0) {
      updates.push(this.CreateNextCase(analyzedData.noNextCases));

      // 先依照衛生局 Email 分組
      const groupedByHealthBureau = analyzedData.noNextCases.reduce((groups, caseItem) => {
        const email = caseItem.HealthBureauEmail;
        // 如果還沒有這個 email 的群組，就建立一個
        if (!groups[email]) {
          groups[email] = [];
        }
        // 將案件加入對應的群組
        groups[email].push(caseItem);
        return groups;
      }, {});

      // 對每個衛生局分別發送郵件
      const emailPromises = [];

      Object.keys(groupedByHealthBureau).map(email => {
        const cases = groupedByHealthBureau[email];
        const listContent = cases.map(item => ({
          ContacCaseNO: item.ContacCaseNO,
          ContactName: item.ContactName
        }));

        emailPromises.push(
          this.SendNotifyEmail({
            email,
            ContacCaseNO: null,
            UserType: 'NonAgreeToBureau', //4.衛生局
            HospName: null,
            ListContent: listContent,
            StartDate: null,
            EndDate: null,
            AppointmentListContent: null,
            SuccessListContent: null,
            PenddingListContent: null,
            NotPairListContent: null,
          })
        );
      });

      // 將所有發信任務加入更新佇列
      updates.push(Promise.all(emailPromises));
    }

    // 新舊Case比對，找出對應OldCase
    
    const casesStatus3data = await Promise.all(
      analyzedData.casesStatus3Encrypt.map(async (caseItem) => {
        const searchParams = {
          Kidmontherid: caseItem.MomIdno,
          KidId: caseItem.ChildIdno, 
          Parity: caseItem.Parity,
          ParityNum: caseItem.parity_num,
          OldCaseID: caseItem.OldCaseId
        };
     
        return await this.findOldCaseData(searchParams);
      })
     );

    // 找出nextCases的下一個志願序
    const oldCaseResult = casesStatus3data.flat();

    // 先將結果分類到兩個陣列
    const { sameDocCases, diffDocCases } = analyzedData.casesStatus3Encrypt
    .filter(newCase => 
      // 先過濾出在 oldCaseResult 中有對應資料的案件
      oldCaseResult.some(oldCase => 
        newCase.ChildIdno === oldCase.KidId
      )
    )
    .reduce((result, newCase) => {
      // 找出對應的舊系統案件
      const matchedOldCase = oldCaseResult.find(oldCase =>
        newCase.KidsHopsCode === oldCase.KidsHopsCode && 
        newCase.KidsDoctorCode === oldCase.KidsDoctorCode
      );

      // 將新案件分類
      if (matchedOldCase) {
        result.sameDocCases.push(newCase);
      } else {
        result.diffDocCases.push(newCase);
      }

      return result;
    }, { 
      sameDocCases: [],
      diffDocCases: [] 
    });


    // 處理相同醫師的案件
    if (sameDocCases.length > 0) {
      updates.push(this.StatusChange(sameDocCases, '2', '2', ''));
    }

    // 處理不同醫師的案件
    if (diffDocCases.length > 0) {
      updates.push(this.StatusChange(diffDocCases, '1', '6', ''));
    }

    // 處理每一筆資料的發信通知
    const diffDocCasesEmailPromises = diffDocCases.map(async (caseItem) => {
      await this.SendNotifyEmail({
        email: caseItem.ContactEmail,
        ContacCaseNO: caseItem.ContacCaseNO,
        UserType: 'NonPairToParent', //7.家長
        HospName: caseItem.KidsHopsName,
        ListContent: null,
        StartDate: null,
        EndDate: null,
        AppointmentListContent: null,
        SuccessListContent: null,
        PenddingListContent: null,
        NotPairListContent: null,
      });

      await this.SendNotifyEmail({
        email: caseItem.KidsDoctorEmail,
        ContacCaseNO: caseItem.ContacCaseNO,
        UserType: 'NonPairToHosp', //8.醫療院所
        HospName: null,
        ListContent: null,
        StartDate: null,
        EndDate: null,
        AppointmentListContent: null,
        SuccessListContent: null,
        PenddingListContent: null,
        NotPairListContent: null,
      });
    });
  
    // 將發信任務加入更新佇列
    updates.push(Promise.all(diffDocCasesEmailPromises));
    

    // 執行所有更新
    await Promise.all(updates);
  }
  

  // 狀態變更
  private async StatusChange(cases: any[], contactStatus: string, caseStatus: string, caseStatusOther: string) {
    try {
      const updatePromises = cases.map(async (caseItem) => {
        try {
          const CaseAcceptListData: any = {
            VERSION: caseItem.CaseVersion + 1,
            LAST_UPDATED: new Date(),
            LAST_UPDATED_BY: 1,
            STATUS: caseStatus, // 媒合狀態 CaseStatus
            STATUS_OTHER: caseStatusOther
          };
  
          // 儲存資料至 CaseAcceptList 表
          const updateResult = await this.caseAcceptListRepository.update(
            {
              PRIORITY_LIST_ID: caseItem.PriorityListId,
              APPLY_JOIN_CONTACT_ID: caseItem.Sno,
            },
            {
              ...CaseAcceptListData,
            },
          );
  
          // 檢查更新是否成功
          if (!updateResult.affected || updateResult.affected === 0) {
            console.error(`更新失敗: CaseAcceptList, PriorityListId: ${caseItem.PriorityListId}, Sno: ${caseItem.Sno}`);
            return; // 或者可以選擇 throw new Error(...)
          }
  
          const ApplyJoinContactData: any = {
            ModifyDT: new Date(),
            ContactStatus: contactStatus, // 收案狀態
          };
  
          // 儲存資料至 ApplyJoinContact 表
          const applyJoinContactResult = await this.applyJoinContactRepository.update(
            {
              Sno: caseItem.Sno,
            },
            {
              ...ApplyJoinContactData,
            },
          );
  
          // 檢查更新是否成功
          if (!applyJoinContactResult.affected || applyJoinContactResult.affected === 0) {
            console.error(`更新失敗: ApplyJoinContact, Sno: ${caseItem.PriorityListId}`);
            return; // 或者可以選擇 throw new Error(...)
          }
        } catch (innerError) {
          console.error(`處理案件時發生錯誤: ${JSON.stringify(caseItem)}`, innerError);
          throw innerError; // 可選擇是否繼續拋出錯誤
        }
      });
  
      // 等待所有更新完成
      await Promise.all(updatePromises);
    } catch (error) {
      console.error('Process same doc cases error:', error);
      throw error;
    }
  }

  // 創建新案子
  private async CreateNextCase(cases: any[]) {
    try {
      const updatePromises = cases.map(async (caseItem) => {
        try {
          // 創建 PriorityList
          const priorityListData: any = {
            VERSION: 1,
            CREATED_BY: 1,  //由民眾端寫入都帶入1使用者
            DATE_CREATED: new Date(),
            LAST_UPDATED_BY: 1,  //由民眾端寫入都帶入1使用者
            LAST_UPDATED: new Date(),
            APPLY_JOIN_CONTACT_ID: caseItem.Sno,
            SEQ: 4, // Plan 的順序 (1, 2, 3) 4:衛生局媒合
          };
  
          // 創建資料至 PriorityList 表
          const savedPriorityList = await this.PriorityListRepository.save(priorityListData);

          // 檢查創建是否成功
          if (!savedPriorityList || !savedPriorityList.PRIORITY_LIST_ID) {
            console.error(`創建失敗: PriorityList, Sno: ${caseItem.Sno}`);
            return;
          }

          // 創建 CaseAcceptList
          const CaseAcceptListData: any = {
            VERSION: 1,
            CREATED_BY: 1,
            DATE_CREATED: new Date(),
            LAST_UPDATED_BY: 1,
            LAST_UPDATED: new Date(),
            APPLY_JOIN_CONTACT_ID: savedPriorityList.APPLY_JOIN_CONTACT_ID,
            PRIORITY_LIST_ID: savedPriorityList.PRIORITY_LIST_ID,
            STATUS: '5', //CASE_ACCEPT_LIST_STATUS 5:待衛生局媒合
            STATUS_OTHER: null,
            CREATED_BY_HEALTH: false,
          };
  
          // 創建資料至 CaseAcceptList 表
          const savedcaseAcceptListData = await this.caseAcceptListRepository.save(CaseAcceptListData);
  
          // 檢查創建是否成功
          if (!savedcaseAcceptListData || !savedcaseAcceptListData.APPLY_JOIN_CONTACT_ID) {
            console.error(
              `創建失敗: CaseAcceptList, PriorityListId: ${savedPriorityList.PRIORITY_LIST_ID}, Sno: ${caseItem.Sno}`,
            );
            return;
          }

        } catch (innerError) {
          console.error(`處理案件時發生錯誤: ${JSON.stringify(caseItem)}`, innerError);
          throw innerError; // 可選擇是否繼續拋出錯誤
        }
      });
  
      // 等待所有更新完成
      await Promise.all(updatePromises);
    } catch (error) {
      console.error('Process same doc cases error:', error);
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

  // 發送通知信
  async SendNotifyEmail(params: {
    email: string;
    ContacCaseNO: string;
    UserType: string;
    HospName: string;
    ListContent: any[],
    StartDate: string;
    EndDate: string;
    AppointmentListContent: string;
    SuccessListContent: string;
    PenddingListContent: string;
    NotPairListContent: string;
  }) {
    const {
      email,
      ContacCaseNO,
      UserType,
      HospName,
      ListContent,
      StartDate,
      EndDate,
      AppointmentListContent,
      SuccessListContent,
      PenddingListContent,
      NotPairListContent,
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
        AppointmentListContent,
        SuccessListContent,
        PenddingListContent,
        NotPairListContent,
      );
    } catch (error) {
      console.error('發送通知信件失敗:', error);
      throw error;
    }
  }
    

}
