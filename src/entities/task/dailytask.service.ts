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

@Injectable()
export class DailyTaskService {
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
    @InjectRepository(Account)
    private accountRepository: Repository<Account>,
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
    .where('caseAccept.STATUS IN (:...statuses)', { statuses: ['1', '3', ''] })
    .orderBy('ContacCaseNO', 'DESC');
    
    const result = await query.getRawMany();
    return result;
  }

  // 分析新舊資料，找出需要處理的案子
  private async analyzeCaseData(UpdateCaseDataResult: any[]) {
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

    // 找出一週內的清單
    const oneWeek = new Date();
    oneWeek.setDate(oneWeek.getDate() - 7);
    const weeklyCasesStatus1 = UpdateCaseDataResult.filter(newCase => 
      newCase.CaseStatus === '1' && new Date(newCase.CreateDT) >= oneWeek
    );
    
    return {
      casesStatus1, //新系統狀態變更用
      casesStatus3, //舊系統資料比對用
      noNextCases, //無下一志願序Case
      NextCases, //下一志願序Case
      casesStatus3Encrypt, //ID加密
      weeklyCasesStatus1, //一週內家長申請清單
    };
  }

  //#region 針對資料做後續[狀態變更]和[發信通知]
  private async updateCaseStatuses(analyzedData: {
    casesStatus1: any[];
    casesStatus3: any[];
    noNextCases: any[];
    NextCases: any[];
    casesStatus3Encrypt: any[];
    weeklyCasesStatus1: any[];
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
                      AppointmentListContent: null,
                      SuccessListContent: null,
                      PenddingListContent: null,
                      NotPairListContent: null,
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
                            AppointmentListContent: null,
                            SuccessListContent: null,
                            PenddingListContent: null,
                            NotPairListContent: null,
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
                const hasMatchingCase = oldCaseResult.some(oldCase => 
                    caseItem.ChildIdno === oldCase.KidId
                );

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
                            AppointmentListContent: null,
                            SuccessListContent: null,
                            PenddingListContent: null,
                            NotPairListContent: null,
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
                            AppointmentListContent: null,
                            SuccessListContent: null,
                            PenddingListContent: null,
                            NotPairListContent: null,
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
  //#endregion
  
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

  // 創建新案子
  private async CreateNextCase(cases: any[]) {
    try {
      // 直接遍歷並創建，不等待完成
      cases.forEach(async (caseItem) => {
        try {
          // 創建 PriorityList
          const priorityListData: any = {
            VERSION: 1,
            CREATED_BY: 1,
            DATE_CREATED: new Date(),
            LAST_UPDATED_BY: 1,
            LAST_UPDATED: new Date(),
            APPLY_JOIN_CONTACT_ID: caseItem.Sno,
            SEQ: 4,
          };
  
          // 儲存 PriorityList 並處理可能的錯誤
          this.PriorityListRepository.save(priorityListData)
            .then(savedPriorityList => {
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
                STATUS: '5',
                STATUS_OTHER: null,
                CREATED_BY_HEALTH: false,
              };
  
              // 儲存 CaseAcceptList 並處理可能的錯誤
              this.caseAcceptListRepository.save(CaseAcceptListData)
                .catch(error => {
                  console.error(
                    `創建失敗: CaseAcceptList, PriorityListId: ${savedPriorityList.PRIORITY_LIST_ID}, Sno: ${caseItem.Sno}`,
                    error
                  );
                });
            })
            .catch(error => {
              console.error(`創建 PriorityList 失敗: ${caseItem.Sno}`, error);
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
