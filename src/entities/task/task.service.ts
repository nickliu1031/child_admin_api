import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApplyJoinContact } from '../applyjoincontact/apply-join-contact.entity';
import { FormsHead } from '../old_db/entity/formshead.entity';

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(ApplyJoinContact)
    private readonly applyJoinContactRepository: Repository<ApplyJoinContact>,
    @InjectRepository(FormsHead, 'oldConnection')
    private formsHeadRepository: Repository<FormsHead>,
  ) {}

  async search() {
    try {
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
          'apply.ContacteMail AS ContacteMail',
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
          'caseAccept.LAST_UPDATED AS CaseLastUpdated',
	        'caseAccept.STATUS AS CaseStatus',
          'code1.CODE_DTL_DESC AS StatusDesc',
          'caseAccept.STATUS_OTHER AS StatusOther',
          'priority.KIDS_HOPS_CODE AS KidsHopsCode',
          'priority.KIDS_HOPS_NAME AS KidsHopsName',
          'priority.KIDS_DOCTOR_CODE AS KidsDocterCode',
          'priority.KIDS_DOCTOR_NAME AS KidsDocterName',
          'account.EMAIL AS KidsDoctorEmail',
          'priority.SEQ AS SEQ',          
          'HospitalO.OrganCityCode AS HospCityCode',
          'HospitalO.OrganAreaCode AS HospAreaCode',
          'HealthBureau.OrganContactEmail AS HealthBureauEmail',
        ])
        // .where('DATEDIFF(DAY, caseAccept.LAST_UPDATED, GETDATE()) > :days', {
        //   days: 0,
        // })
        .orderBy('ContacCaseNO', 'DESC');

        // 查詢舊系統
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
          'ISNULL(fh.Fetus, 0) AS ParityNum',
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

      const newCaseResult = await newQuery.getRawMany();
      const oldCaseResult = await oldQuery.getRawMany();

      // 找出超過兩天沒動作的案件
      let TwodaysCases = newCaseResult.filter((item) => {
        
        // 檢查日期值是否存在
        if (!item.CaseLastUpdated) {
          return false;
        }
        
        const lastUpdated = new Date(item.CaseLastUpdated);
        const today = new Date();        
        const diffDays = Math.floor((today.getTime() - lastUpdated.getTime()) / (1000 * 60 * 60 * 24));
        
        return item.CaseStatus === '1' && diffDays > 2;
      });

      // 從超過兩天的案子中找出，有下一個志願序的案子
      const nextCases = newCaseResult.filter(newCase => {
        return TwodaysCases.some(twoDayCase => {
          // 檢查 ContacCaseNO 相同
          const caseNoMatch = twoDayCase.ContacCaseNO === newCase.ContacCaseNO;
          // 檢查 SEQ+1 相同
          const seqMatch = Number(twoDayCase.SEQ) + 1 === Number(newCase.SEQ);
          
          return caseNoMatch && seqMatch;
        });
      });

      // 從超過兩天的案子中找出，沒有下一個志願序的案子
      const noNextCases = TwodaysCases.filter(item => {
        return Number(item.SEQ) === 3;
      });

      // 找出已於舊系統收案的案子，[相同]院所和醫師收案
      const sameDocCases = newCaseResult.filter(newCase => {
        // 找出對應的舊案件
        const matchedOldCase = oldCaseResult.find(oldCase => 
          oldCase.ContacCaseNO === newCase.OldCaseId
        );
        
        // 如果找到對應的舊案件，則檢查所有條件
        if (matchedOldCase) {
          return newCase.CaseStatus === '3' && 
                 matchedOldCase.CaseAcceptStatus === '2' &&
                 (newCase.KidsHopsCode === matchedOldCase.KidsHopsCode &&
                 newCase.KidsDocterCode === matchedOldCase.KidsDocterCode);
        }
        
        return false;
      });

      // 找出已於舊系統收案的案子，[不同]院所或醫師收案
      const diffDocCases = newCaseResult.filter(newCase => {
        // 找出對應的舊案件
        const matchedOldCase = oldCaseResult.find(oldCase => 
          oldCase.ContacCaseNO === newCase.OldCaseId
        );
        
        // 如果找到對應的舊案件，則檢查所有條件
        if (matchedOldCase) {
          return newCase.CaseStatus === '3' && 
                 matchedOldCase.CaseAcceptStatus === '2' &&
                 (newCase.KidsHopsCode !== matchedOldCase.KidsHopsCode ||
                 newCase.KidsDocterCode !== matchedOldCase.KidsDocterCode);
        }
        
        return false;
      });






      
      return newCaseResult;
    } catch (error) {
      console.error('Search error:', error);
      throw error;
    }
  }
}
