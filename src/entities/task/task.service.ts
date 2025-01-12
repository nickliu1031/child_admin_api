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
      const { newCaseResult, oldCaseResult } = await this.fetchAllCaseData();
      
      // 2. 分析資料
      const analyzedData = await this.analyzeCaseData(newCaseResult, oldCaseResult);
      
      // 3. 更新資料
      await this.updateCaseStatuses(analyzedData);

      return newCaseResult;
    } catch (error) {
      console.error('Search error:', error);
      throw error;
    }
  }

  // 找出新舊系統案子
  private async fetchAllCaseData() {
    // 找出新系統案子
    const newQuery = this.applyJoinContactRepository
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

    // 找出舊系統案子
    const oldQuery = this.formsHeadRepository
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

    

    // 使用 map 處理每一筆資料，對所有資料進行解密和更新
    const oldDataResult = await oldQuery.getRawMany();

    const oldCaseResult = oldDataResult.map((item) => {
      return {
        ...item,
        Kidmontherid: item.Kidmontherid ? this.AES_Decrypt(item.Kidmontherid, 'CIli1h1||i!!l--d') : null,
        KidId: item.KidId ? this.AES_Decrypt(item.KidId, 'CIli1h1||i!!l--d') : null,
        ContactIdno: item.ContactIdno ? this.AES_Decrypt(item.ContactIdno, 'CIli1h1||i!!l--d') : null,
      };
    });

    // 取得新系統資料
    const newCaseResult = await newQuery.getRawMany();

    // 返回解密後的舊資料和新資料
    return { 
      newCaseResult, 
      oldCaseResult,  // 使用解密後的資料
    };
  }

  // 分析新舊資料，找出需要處理的案子
  private async analyzeCaseData(newCaseResult: any[], oldCaseResult: any[]) {
    // 找出超過兩天沒動作的案件
    const TwodaysCases = newCaseResult.filter((item) => {
      if (!item.CaseLastUpdated) return false;
      
      const lastUpdated = new Date(item.CaseLastUpdated);
      const today = new Date();        
      const diffDays = Math.floor(
        (today.getTime() - lastUpdated.getTime()) / (1000 * 60 * 60 * 24)
      );
      
      return item.CaseStatus === '1' && diffDays > 2;
    });
  
    // 從超過兩天的案子中找出有下一個志願序的案子
    const nextCases = newCaseResult.filter(newCase => 
      TwodaysCases.some(twoDayCase => 
        twoDayCase.ContacCaseNO === newCase.ContacCaseNO && 
        Number(twoDayCase.SEQ) + 1 === Number(newCase.SEQ)
      )
    );
  
    // 從超過兩天的案子中找出沒有下一個志願序的案子
    const noNextCases = TwodaysCases.filter(item => Number(item.SEQ) === 3);
  
    // 分析舊系統相關案件
    const { sameDocCases, diffDocCases } = newCaseResult.reduce((acc, newCase) => {
      if (newCase.CaseStatus !== '3') {
        return acc;
      }
      const matchedOldCase = oldCaseResult.find(oldCase =>
        newCase.OldCaseId !== oldCase.ContacCaseNO &&
        newCase.ChildIdno === oldCase.KidId &&
        newCase.MomIdno === oldCase.Kidmontherid &&
        newCase.Parity === oldCase.Parity &&
        newCase.Parity_num === oldCase.ParityNum
      );
    
      // 如果找到匹配的舊案件，檢查醫師屬性
      if (matchedOldCase) {
        if (newCase.KidsDoctorCode === matchedOldCase.KidsDoctorCode &&
            newCase.KidsHopsCode === matchedOldCase.KidsHopsCode) {
          acc.sameDocCases.push(newCase); // 相同醫師的案件
        } else {
          acc.diffDocCases.push(newCase); // 不同醫師的案件
        }
      }
      
      return acc;
    }, { sameDocCases: [], diffDocCases: [] });
    
    return {
      TwodaysCases,
      nextCases,
      noNextCases,
      sameDocCases,
      diffDocCases
    };
  }

  // 針對資料做後續[狀態變更]和[發信通知]
  private async updateCaseStatuses(analyzedData: {
    TwodaysCases: any[];
    nextCases: any[];
    noNextCases: any[];
    sameDocCases: any[];
    diffDocCases: any[];
  }) {
    // 更新案例狀態的邏輯
    const updates = [];

    // 處理超過兩天沒有動作的案子
    if (analyzedData.TwodaysCases.length > 0) {
      updates.push(this.StatusChange(analyzedData.TwodaysCases, '1', '4', '已超過2天未處理'));
    }

    // 處理超過兩天沒有動作，並且有下一個志願序的案件
    if (analyzedData.nextCases.length > 0) {
      updates.push(this.StatusChange(analyzedData.nextCases, '1', '1', ''));
    
      // 處理每一筆資料的發信通知
      const nextCasesEmailPromises = analyzedData.nextCases.map(async (caseItem) => {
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

      // 先將資料整理成所需的格式
      const listContent = analyzedData.noNextCases.map(item => ({
        ContacCaseNO: item.ContacCaseNO,
        ChildId: item.ChildIdno
      }));

      // 處理每一筆資料的發信通知
      const nnoNextCasesEmailPromises = analyzedData.noNextCases.map(async (caseItem) => {
        await this.SendNotifyEmail({
          email: caseItem.HealthBureauEmail,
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
        });
      });
    
      // 將發信任務加入更新佇列
      updates.push(Promise.all(nnoNextCasesEmailPromises));
    }

    // 處理相同醫師的案件
    if (analyzedData.sameDocCases.length > 0) {
      updates.push(this.StatusChange(analyzedData.sameDocCases, '2', '2', ''));
    }

    // 處理不同醫師的案件
    if (analyzedData.diffDocCases.length > 0) {
      updates.push(this.StatusChange(analyzedData.diffDocCases, '1', '6', ''));
    
      // 處理每一筆資料的發信通知
      const diffDocCasesEmailPromises = analyzedData.diffDocCases.map(async (caseItem) => {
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
    }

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
