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
export class WeeklyTaskService {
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
      const WeeklyApplyData = await this.findUpdateCaseData();
      
      // 2. 分析資料
      //const analyzedData = await this.analyzeCaseData(UpdateCaseDataResult);
      
      // 3. 更新資料
      //await this.updateCaseStatuses(WeeklyApplyData);

      //return analyzedData;
      return WeeklyApplyData;
    } catch (error) {
      console.error('Search error:', error);
      throw error;
    }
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
      'HealthBureau.OrganSno AS OrganSno',
    ])
    .where('caseAccept.STATUS IN (:...statuses)', { statuses: ['1', '3', ''] })
    .orderBy('ContacCaseNO', 'DESC');
    
    const result = await query.getRawMany();
    return result;
  }
  


}