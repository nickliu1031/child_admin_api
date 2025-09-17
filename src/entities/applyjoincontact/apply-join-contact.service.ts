import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApplyJoinContact } from './apply-join-contact.entity';
import { PriorityList } from '../PriorityList/priority-list.entity';
import { CaseAcceptList } from '../caseAcceptList/case-accept-list.entity';
import { FormsHead } from '../old_db/entity/formshead.entity';
import { Account } from '../account/account.entity';
import * as crypto from 'crypto';
import { IsNull } from 'typeorm';
import * as dayjs from 'dayjs'

@Injectable()
export class ApplyJoinContactService {
  constructor(
    @InjectRepository(FormsHead, 'oldConnection')
    private formsHeadRepository: Repository<FormsHead>,

    @InjectRepository(ApplyJoinContact)
    private applyJoinContactRepository: Repository<ApplyJoinContact>,
    @InjectRepository(PriorityList)
    private PriorityListRepository: Repository<PriorityList>,
    @InjectRepository(CaseAcceptList)
    private caseAcceptListRepository: Repository<CaseAcceptList>,
    @InjectRepository(Account)
    private accountRepository: Repository<Account>,
  ) { }

  // 創建新記錄
  async create(data: Partial<ApplyJoinContact>): Promise<ApplyJoinContact> {
    const newEntry = this.applyJoinContactRepository.create(data);
    return this.applyJoinContactRepository.save(newEntry);
  }

  // 查詢所有記錄
  async findAll(): Promise<ApplyJoinContact[]> {
    return this.applyJoinContactRepository.find();
  }

  // 查詢 ApplyJoinContact 並 JOIN CODE_DTL 取得 ContactStatus 的描述
  async findOne(
    caseNumber: string,
    //caseVerificationCode: string,
  ): Promise<any> {
    //return this.applyJoinContactRepository
    const result = await this.applyJoinContactRepository
      .createQueryBuilder('apply')
      .leftJoinAndSelect(
        'CODE_DTL',
        'code',
        'apply.ContactStatus = code.CODE_NO AND code.CODE_ID = :codeId',
        {
          codeId: 'CONTACT_STATUS',
        },
      )
      .leftJoin(
        'PRIORITY_LIST',
        'priority',
        'apply.Sno = priority.APPLY_JOIN_CONTACT_ID',
      )
      .leftJoin(
        'CASE_ACCEPT_LIST',
        'caseAccept',
        'priority.PRIORITY_LIST_ID = caseAccept.PRIORITY_LIST_ID',
      )
      .leftJoin(
        'CODE_DTL',
        'caseStatusCode',
        'caseAccept.STATUS = caseStatusCode.CODE_NO AND caseStatusCode.CODE_ID = :caseAcceptStatusId',
        {
          caseAcceptStatusId: 'CASE_ACCEPT_LIST_STATUS',
        },
      )
      .leftJoin(
        'HospitalOrgan',
        'hosporgan',
        'hosporgan.OrganCode = priority.KIDS_HOPS_CODE',
        {
          caseAcceptStatusId: 'CASE_ACCEPT_LIST_STATUS',
        },
      )
      .select([
        'apply.Sno AS Sno',
        'apply.ContacCaseNO AS ContacCaseNO',
        'apply.Relation AS Contactrelation',
        'apply.ContactName AS ContactName',
        'apply.Nationality AS MomNationality',
        'apply.MomIdno AS Kidmontherid',
        'apply.ContactTel AS ContactTel',
        'apply.CaseVerifyCode AS ContactTelVerify',
        'apply.ContacteMail AS ContacteMail',
        'apply.CaseVerifyCode AS CaseVerifyCode',
        'apply.isborn AS IsBorn',
        'apply.ChildName AS KidName',
        'apply.ChildIdno AS KidId',
        'apply.kid_no_census AS KidNoCensus',
        'CONVERT(VARCHAR(10),apply.KidsBD,126) AS kidbirthdate',
        'RTRIM(apply.parity) AS Parity',
        'apply.parity_num AS ParityNum',
        'RTRIM(apply.LivingCityCode) AS LivingCityCode',
        'RTRIM(apply.LivingAreaCode) AS LivingAreaCode',
        'RTRIM(apply.LivingAdress) AS LivingAdress',
        'RTRIM(apply.RegCityCode) AS RegCityCode',
        'RTRIM(apply.RegAreaCode) AS RegAreaCode',
        'RTRIM(apply.RegAddress) AS RegAddress',
        'CONVERT(VARCHAR(10),apply.CreateDT,126) AS CreateDT',
        'apply.ContactStatus AS ContactStatus',
        'apply.CloseReason AS CloseReason',
        'apply.TransferHospsCode AS TransferHospsCode',
        'apply.TransferHospsName AS TransferHospsName',
        'apply.TransferHospsDT AS TransferHospsDT',
        'apply.ProcessUnit AS ProcessUnit',
        'apply.ModifyDT AS ModifyDT',
        'apply.ModifyUser AS ModifyUser',
        'apply.ChildSex AS ChildSex',
        'apply.OldCaseId AS OldCaseId',
        'apply.ContactIdno AS ContactIdno',
        'CONVERT(VARCHAR(10),apply.ChildBrDt,126) AS ChildBrDt',
        'apply.caseType AS caseType',
        'apply.ChildName AS ChildName',
        // 取得 CODE_DTL 的描述，並指定別名
        'code.CODE_DTL_DESC AS ContactStatusDesc',
        // PRIORITY_LIST
        'priority.PRIORITY_LIST_ID AS PriorityListId',
        'priority.SEQ AS Seq',
        'hosporgan.OrganCityCode AS hosp_city_area_a',
        'hosporgan.OrganAreaCode AS hosp_city_area_b',
        'priority.KIDS_HOPS_CODE AS KidsHopsCode',
        'priority.KIDS_HOPS_NAME AS KidsHopsName',
        'priority.KIDS_DOCTOR_CODE AS KidsDoctorCode',
        'priority.KIDS_DOCTOR_NAME AS KidsDoctorName',
        // CASE_ACCEPT_LIST
        'caseAccept.CASE_ACCEPT_LIST_ID AS CaseAcceptListId',
        'caseAccept.STATUS AS CaseAcceptStatus',
        'caseAccept.STATUS_OTHER AS StatusOther',
        'caseAccept.CREATED_BY_HEALTH AS CreatedByHealth',
        'caseStatusCode.CODE_DTL_DESC AS CaseAcceptStatusDesc',
      ])
      .where('apply.ContacCaseNO = :caseNumber', { caseNumber })
      .getRawMany();

    const priorityList = result.reduce((acc, row) => {
      if (row.PriorityListId) {
        acc.push({
          PriorityListId: row.PriorityListId,
          Seq: row.Seq,
          hosp_city_area_a: row.hosp_city_area_a,
          hosp_city_area_b: row.hosp_city_area_b,
          hosp_code: row.KidsHopsCode,
          hosp_name: row.KidsHopsName,
          childDoc: row.KidsDoctorCode,
          childDocName: row.KidsDoctorName,
          caseAcceptListId: row.CaseAcceptListId,
          application_status: row.CaseAcceptStatus,
          application_status_desc: row.CaseAcceptStatusDesc,
          rejectionReasonDesc: row.StatusOther,
          CreatedByHealth: row.CreatedByHealth,
        });
      }
      return acc;
    }, []);

    if (result.length <= 0) throw { success: true, message: 'no data', object: [] }

    const mainApplyData = result[0];

    return {
      Sno: mainApplyData.Sno,
      ContacCaseNO: mainApplyData.ContacCaseNO,
      contactRelation: mainApplyData.Contactrelation,
      contactName: mainApplyData.ContactName,
      momNationality: mainApplyData.MomNationality,
      momIdno: mainApplyData.Kidmontherid,
      contactTel: mainApplyData.ContactTel,
      contactTelVerify: mainApplyData.ContactTelVerify,
      contactEmail: mainApplyData.ContacteMail,
      caseVerifyCode: mainApplyData.CaseVerifyCode,
      isborn: mainApplyData.IsBorn,
      childBornDate: mainApplyData.ChildBrDt, //預產日期
      childName: mainApplyData.KidName,
      childId: mainApplyData.KidId,
      childBirthDate: mainApplyData.kidbirthdate,
      parity: mainApplyData.Parity,
      parity_num: mainApplyData.ParityNum,
      livingCityCode: mainApplyData.LivingCityCode,
      livingAreaCode: mainApplyData.LivingAreaCode,
      livingAdress: mainApplyData.LivingAdress,
      regCityCode: mainApplyData.RegCityCode,
      regAreaCode: mainApplyData.RegAreaCode,
      regAddress: mainApplyData.RegAddress,
      hosp_city_area_a: mainApplyData.hosp_city_area_a,
      hosp_city_area_b: mainApplyData.hosp_city_area_b,
      hosp_code: mainApplyData.KidsHopsCode,
      hosp_name: mainApplyData.KidsHopsName,
      childDoc: mainApplyData.KidsDoctorCode,
      childDocName: mainApplyData.KidsDoctorName,
      application_status: mainApplyData.CaseAcceptStatus,
      application_status_desc: mainApplyData.CaseAcceptStatusDesc,
      rejectionReasonDesc: mainApplyData.StatusOther,
      KidNoCensus: mainApplyData.KidNoCensus,
      CreateDT: mainApplyData.CreateDT,
      ContactStatus: mainApplyData.ContactStatus,
      CloseReason: mainApplyData.CloseReason,
      ProcessUnit: mainApplyData.ProcessUnit,
      ModifyDT: mainApplyData.ModifyDT,
      ModifyUser: mainApplyData.ModifyUser,
      OldCaseId: mainApplyData.OldCaseId,
      ChildSex: mainApplyData.ChildSex,
      CaseType: mainApplyData.caseType,
      LivingAdressZip: mainApplyData.LivingAdressZip,
      ContactStatusDesc: mainApplyData.ContactStatusDesc,
      PriorityList: priorityList,
    };
  }

  async findHosp(
    hospCode: string,
    caseNumber: string,
    caseAcceptListId: number,
    //caseVerificationCode: string,
  ): Promise<any> {
    //return this.applyJoinContactRepository
    const result = await this.applyJoinContactRepository
      .createQueryBuilder('apply')
      .leftJoinAndSelect(
        'CODE_DTL',
        'code',
        'apply.ContactStatus = code.CODE_NO AND code.CODE_ID = :codeId',
        {
          codeId: 'CONTACT_STATUS',
        },
      )
      .leftJoin(
        'PRIORITY_LIST',
        'priority',
        'apply.Sno = priority.APPLY_JOIN_CONTACT_ID',
      )
      .leftJoin(
        'CASE_ACCEPT_LIST',
        'caseAccept',
        'priority.PRIORITY_LIST_ID = caseAccept.PRIORITY_LIST_ID',
      )
      .leftJoin(
        'CODE_DTL',
        'caseStatusCode',
        'caseAccept.STATUS = caseStatusCode.CODE_NO AND caseStatusCode.CODE_ID = :caseAcceptStatusId',
        {
          caseAcceptStatusId: 'CASE_ACCEPT_LIST_STATUS',
        },
      )
      .leftJoin(
        'HospitalOrgan',
        'hosporgan',
        'hosporgan.OrganCode = priority.KIDS_HOPS_CODE',
        {
          caseAcceptStatusId: 'CASE_ACCEPT_LIST_STATUS',
        },
      )
      .select([
        // 明確指定欄位別名，避免自動添加 apply_ 前綴
        'apply.Sno AS Sno',
        'apply.ContacCaseNO AS ContacCaseNO',
        'apply.Relation AS Contactrelation',
        'apply.ContactName AS ContactName',
        'apply.Nationality AS MomNationality',
        'apply.MomIdno AS Kidmontherid',
        'apply.ContactTel AS ContactTel',
        'apply.CaseVerifyCode AS ContactTelVerify',
        'apply.ContacteMail AS ContacteMail',
        'apply.CaseVerifyCode AS CaseVerifyCode',
        'apply.isborn AS IsBorn',
        'apply.ChildName AS KidName',
        'apply.ChildIdno AS KidId',
        'apply.kid_no_census AS KidNoCensus',
        'CONVERT(VARCHAR(10),apply.KidsBD,126) AS kidbirthdate',
        'RTRIM(apply.parity) AS Parity',
        'apply.parity_num AS ParityNum',
        'RTRIM(apply.LivingCityCode) AS LivingCityCode',
        'RTRIM(apply.LivingAreaCode) AS LivingAreaCode',
        'RTRIM(apply.LivingAdress) AS LivingAdress',
        'RTRIM(apply.RegCityCode) AS RegCityCode',
        'RTRIM(apply.RegAreaCode) AS RegAreaCode',
        'RTRIM(apply.RegAddress) AS RegAddress',
        'CONVERT(VARCHAR(10),apply.CreateDT,126) AS CreateDT',
        'apply.ContactStatus AS ContactStatus',
        'apply.CloseReason AS CloseReason',
        'apply.TransferHospsCode AS TransferHospsCode',
        'apply.TransferHospsName AS TransferHospsName',
        'apply.TransferHospsDT AS TransferHospsDT',
        'apply.ProcessUnit AS ProcessUnit',
        'apply.ModifyDT AS ModifyDT',
        'apply.ModifyUser AS ModifyUser',
        'apply.ChildSex AS ChildSex',
        'apply.OldCaseId AS OldCaseId',
        'apply.ContactIdno AS ContactIdno',
        'CONVERT(VARCHAR(10),apply.ChildBrDt,126) AS ChildBrDt',
        'apply.caseType AS caseType',
        'apply.ChildName AS ChildName',
        // 取得 CODE_DTL 的描述，並指定別名
        'code.CODE_DTL_DESC AS ContactStatusDesc',
        // PRIORITY_LIST
        'priority.PRIORITY_LIST_ID AS PriorityListId',
        'priority.SEQ AS Seq',
        'hosporgan.OrganCityCode AS hosp_city_area_a',
        'hosporgan.OrganAreaCode AS hosp_city_area_b',
        'priority.KIDS_HOPS_CODE AS KidsHopsCode',
        'priority.KIDS_HOPS_NAME AS KidsHopsName',
        'priority.KIDS_DOCTOR_CODE AS KidsDoctorCode',
        'priority.KIDS_DOCTOR_NAME AS KidsDoctorName',
        // CASE_ACCEPT_LIST
        'caseAccept.CASE_ACCEPT_LIST_ID AS CaseAcceptListId',
        'caseAccept.STATUS AS CaseAcceptStatus',
        'caseAccept.STATUS_OTHER AS StatusOther',
        'caseAccept.CREATED_BY_HEALTH AS CreatedByHealth',
        'caseStatusCode.CODE_DTL_DESC AS CaseAcceptStatusDesc',
      ])
      .where('apply.ContacCaseNO = :caseNumber', { caseNumber })
      .andWhere('caseAccept.CASE_ACCEPT_LIST_ID = :caseAcceptListId', { caseAcceptListId })
      .andWhere('priority.kids_hops_code = :hospCode', { hospCode })
      .getRawMany();



    if (result.length <= 0) throw { success: true, message: 'no data', object: [] }

    const mainApplyData = result[0];

    return {
      Sno: mainApplyData.Sno,
      ContacCaseNO: mainApplyData.ContacCaseNO,
      contactRelation: mainApplyData.Contactrelation,
      contactName: mainApplyData.ContactName,
      momNationality: mainApplyData.MomNationality,
      momIdno: mainApplyData.Kidmontherid,
      contactTel: mainApplyData.ContactTel,
      contactTelVerify: mainApplyData.ContactTelVerify,
      contactEmail: mainApplyData.ContacteMail,
      caseVerifyCode: mainApplyData.CaseVerifyCode,
      isborn: mainApplyData.IsBorn,
      childBornDate: mainApplyData.ChildBrDt, //預產日期
      childName: mainApplyData.KidName,
      childId: mainApplyData.KidId,
      childBirthDate: mainApplyData.kidbirthdate,
      parity: mainApplyData.Parity,
      parity_num: mainApplyData.ParityNum,
      livingCityCode: mainApplyData.LivingCityCode,
      livingAreaCode: mainApplyData.LivingAreaCode,
      livingAdress: mainApplyData.LivingAdress,
      regCityCode: mainApplyData.RegCityCode,
      regAreaCode: mainApplyData.RegAreaCode,
      regAddress: mainApplyData.RegAddress,
      hosp_city_area_a: mainApplyData.hosp_city_area_a,
      hosp_city_area_b: mainApplyData.hosp_city_area_b,
      hosp_code: mainApplyData.KidsHopsCode,
      hosp_name: mainApplyData.KidsHopsName,
      childDoc: mainApplyData.KidsDoctorCode,
      childDocName: mainApplyData.KidsDoctorName,
      application_status: mainApplyData.CaseAcceptStatus,
      application_status_desc: mainApplyData.CaseAcceptStatusDesc,
      rejectionReasonDesc: mainApplyData.StatusOther,
      KidNoCensus: mainApplyData.KidNoCensus,
      CreateDT: mainApplyData.CreateDT,
      ContactStatus: mainApplyData.ContactStatus,
      CloseReason: mainApplyData.CloseReason,
      ProcessUnit: mainApplyData.ProcessUnit,
      ModifyDT: mainApplyData.ModifyDT,
      ModifyUser: mainApplyData.ModifyUser,
      OldCaseId: mainApplyData.OldCaseId,
      ChildSex: mainApplyData.ChildSex,
      CaseType: mainApplyData.caseType,
      LivingAdressZip: mainApplyData.LivingAdressZip,
      ContactStatusDesc: mainApplyData.ContactStatusDesc,
      PriorityListId: mainApplyData.PriorityListId,
      CaseAcceptListId: mainApplyData.CaseAcceptListId,
      Seq: mainApplyData.Seq,
      CreatedByHealth: mainApplyData.CreatedByHealth,
    };
  }

  async findBureau(
    caseNumber: string,
  ): Promise<any> {
    const result = await this.applyJoinContactRepository
      .createQueryBuilder('apply')
      .leftJoinAndSelect(
        'CODE_DTL',
        'code',
        'apply.ContactStatus = code.CODE_NO AND code.CODE_ID = :codeId',
        {
          codeId: 'CONTACT_STATUS',
        },
      )
      .leftJoin(
        'PRIORITY_LIST',
        'priority',
        'apply.Sno = priority.APPLY_JOIN_CONTACT_ID',
      )
      .leftJoin(
        'CASE_ACCEPT_LIST',
        'caseAccept',
        'priority.PRIORITY_LIST_ID = caseAccept.PRIORITY_LIST_ID',
      )
      .leftJoin(
        'CODE_DTL',
        'caseStatusCode',
        'caseAccept.STATUS = caseStatusCode.CODE_NO AND caseStatusCode.CODE_ID = :caseAcceptStatusId',
        {
          caseAcceptStatusId: 'CASE_ACCEPT_LIST_STATUS',
        },
      )
      .leftJoin(
        'HospitalOrgan',
        'hosporgan',
        'hosporgan.OrganCode = priority.KIDS_HOPS_CODE',
        {
          caseAcceptStatusId: 'CASE_ACCEPT_LIST_STATUS',
        },
      )
      .select([
        // 明確指定欄位別名，避免自動添加 apply_ 前綴
        'apply.Sno AS Sno',
        'apply.ContacCaseNO AS ContacCaseNO',
        'apply.Relation AS Contactrelation',
        'apply.ContactName AS ContactName',
        'apply.Nationality AS MomNationality',
        'apply.MomIdno AS Kidmontherid',
        'apply.ContactTel AS ContactTel',
        'apply.CaseVerifyCode AS ContactTelVerify',
        'apply.ContacteMail AS ContacteMail',
        'apply.CaseVerifyCode AS CaseVerifyCode',
        'apply.isborn AS IsBorn',
        'apply.ChildName AS KidName',
        'apply.ChildIdno AS KidId',
        'apply.kid_no_census AS KidNoCensus',
        'CONVERT(VARCHAR(10),apply.KidsBD,126) AS kidbirthdate',
        'RTRIM(apply.parity) AS Parity',
        'apply.parity_num AS ParityNum',
        'RTRIM(apply.LivingCityCode) AS LivingCityCode',
        'RTRIM(apply.LivingAreaCode) AS LivingAreaCode',
        'RTRIM(apply.LivingAdress) AS LivingAdress',
        'RTRIM(apply.RegCityCode) AS RegCityCode',
        'RTRIM(apply.RegAreaCode) AS RegAreaCode',
        'RTRIM(apply.RegAddress) AS RegAddress',
        'CONVERT(VARCHAR(10),apply.CreateDT,126) AS CreateDT',
        'apply.ContactStatus AS ContactStatus',
        'apply.CloseReason AS CloseReason',
        'apply.TransferHospsCode AS TransferHospsCode',
        'apply.TransferHospsName AS TransferHospsName',
        'apply.TransferHospsDT AS TransferHospsDT',
        'apply.ProcessUnit AS ProcessUnit',
        'apply.ModifyDT AS ModifyDT',
        'apply.ModifyUser AS ModifyUser',
        'apply.ChildSex AS ChildSex',
        'apply.OldCaseId AS OldCaseId',
        'apply.ContactIdno AS ContactIdno',
        'CONVERT(VARCHAR(10),apply.ChildBrDt,126) AS ChildBrDt',
        'apply.caseType AS caseType',
        'apply.ChildName AS ChildName',
        // 取得 CODE_DTL 的描述，並指定別名
        'code.CODE_DTL_DESC AS ContactStatusDesc',
        // PRIORITY_LIST
        'priority.PRIORITY_LIST_ID AS PriorityListId',
        'priority.SEQ AS Seq',
        'hosporgan.OrganCityCode AS hosp_city_area_a',
        'hosporgan.OrganAreaCode AS hosp_city_area_b',
        'priority.KIDS_HOPS_CODE AS KidsHopsCode',
        'priority.KIDS_HOPS_NAME AS KidsHopsName',
        'priority.KIDS_DOCTOR_CODE AS KidsDoctorCode',
        'priority.KIDS_DOCTOR_NAME AS KidsDoctorName',
        // CASE_ACCEPT_LIST
        'caseAccept.CASE_ACCEPT_LIST_ID AS CaseAcceptListId',
        'caseAccept.STATUS AS CaseAcceptStatus',
        'caseAccept.STATUS_OTHER AS StatusOther',
        'caseAccept.CREATED_BY_HEALTH AS CreatedByHealth',
        'caseStatusCode.CODE_DTL_DESC AS CaseAcceptStatusDesc',
      ])
      .where('apply.ContacCaseNO = :caseNumber', { caseNumber })
      .andWhere('priority.SEQ <= :seq', { seq: '4' })   //只取前3家
      .orderBy('priority.SEQ', 'ASC') // 按 SEQ 排序
      .getRawMany();

    const count = result.length;

    if (result.length <= 0) throw { success: true, message: 'no data', object: [] }

    const mainApplyData = result[0];

    const priorityData = result.reduce((acc: any, row: any) => {
      if (row.Seq) {
        // 如果是第4筆(衛生局媒合)就用 appli_ 前綴
        const prefix = row.Seq === 4 ? 'appli' : `p${row.Seq}`;

        acc[`${prefix}_hosp_city_area_a`] = row.hosp_city_area_a || '';
        acc[`${prefix}_hosp_city_area_b`] = row.hosp_city_area_b || '';
        acc[`${prefix}_hosp_code`] = row.KidsHopsCode || '';
        acc[`${prefix}_childDoc`] = row.KidsDoctorCode || '';
        acc[`${prefix}_application_status_desc`] = row.CaseAcceptStatusDesc || '';
        acc[`${prefix}_rejectionReasonDesc`] = row.StatusOther;
      }
      return acc;
    }, {});

    return {
      Sno: mainApplyData.Sno,
      ContacCaseNO: mainApplyData.ContacCaseNO,
      contactRelation: mainApplyData.Contactrelation,
      contactName: mainApplyData.ContactName,
      momNationality: mainApplyData.MomNationality,
      momIdno: mainApplyData.Kidmontherid,
      contactIdno: mainApplyData.ContactIdno,
      contactTel: mainApplyData.ContactTel,
      contactTelVerify: mainApplyData.ContactTelVerify,
      contactEmail: mainApplyData.ContacteMail,
      caseVerifyCode: mainApplyData.CaseVerifyCode,
      isborn: mainApplyData.IsBorn,
      childBornDate: mainApplyData.ChildBrDt, //預產日期
      childName: mainApplyData.KidName,
      childId: mainApplyData.KidId,
      childBirthDate: mainApplyData.kidbirthdate,
      parity: mainApplyData.Parity,
      parity_num: mainApplyData.ParityNum,
      livingCityCode: mainApplyData.LivingCityCode,
      livingAreaCode: mainApplyData.LivingAreaCode,
      livingAdress: mainApplyData.LivingAdress,
      regCityCode: mainApplyData.RegCityCode,
      regAreaCode: mainApplyData.RegAreaCode,
      regAddress: mainApplyData.RegAddress,
      // hosp_city_area_a: mainApplyData.hosp_city_area_a,
      // hosp_city_area_b: mainApplyData.hosp_city_area_b,
      // hosp_code: mainApplyData.KidsHopsCode,
      // hosp_name: mainApplyData.KidsHopsName,
      // childDoc: mainApplyData.KidsDoctorCode,
      // childDocName: mainApplyData.KidsDoctorName,
      application_status: result[count - 1].CaseAcceptStatus,
      // application_status_desc: mainApplyData.CaseAcceptStatusDesc,
      // rejectionReasonDesc: mainApplyData.StatusOther,
      KidNoCensus: mainApplyData.KidNoCensus,
      CreateDT: mainApplyData.CreateDT,
      ContactStatus: mainApplyData.ContactStatus,
      CloseReason: mainApplyData.CloseReason,
      ProcessUnit: mainApplyData.ProcessUnit,
      ModifyDT: mainApplyData.ModifyDT,
      ModifyUser: mainApplyData.ModifyUser,
      OldCaseId: mainApplyData.OldCaseId,
      ChildSex: mainApplyData.ChildSex,
      CaseType: mainApplyData.caseType,
      LivingAdressZip: mainApplyData.LivingAdressZip,
      ContactStatusDesc: mainApplyData.ContactStatusDesc,
      PriorityListId: mainApplyData.PriorityListId,
      Seq: mainApplyData.Seq,
      CreatedByHealth: mainApplyData.CreatedByHealth,
      ...priorityData
    };
  }

  async findBureauAdmin(
    caseNumber: string,
  ): Promise<any> {
    const result = await this.applyJoinContactRepository
      .createQueryBuilder('apply')
      .leftJoinAndSelect(
        'CODE_DTL',
        'code',
        'apply.ContactStatus = code.CODE_NO AND code.CODE_ID = :codeId',
        {
          codeId: 'CONTACT_STATUS',
        },
      )
      .leftJoin(
        'PRIORITY_LIST',
        'priority',
        'apply.Sno = priority.APPLY_JOIN_CONTACT_ID',
      )
      .leftJoin(
        'CASE_ACCEPT_LIST',
        'caseAccept',
        'priority.PRIORITY_LIST_ID = caseAccept.PRIORITY_LIST_ID',
      )
      .leftJoin(
        'CODE_DTL',
        'caseStatusCode',
        'caseAccept.STATUS = caseStatusCode.CODE_NO AND caseStatusCode.CODE_ID = :caseAcceptStatusId',
        {
          caseAcceptStatusId: 'CASE_ACCEPT_LIST_STATUS',
        },
      )
      .leftJoin(
        'HospitalOrgan',
        'hosporgan',
        'hosporgan.OrganCode = priority.KIDS_HOPS_CODE',
        {
          caseAcceptStatusId: 'CASE_ACCEPT_LIST_STATUS',
        },
      )
      .select([
        // 明確指定欄位別名，避免自動添加 apply_ 前綴
        'apply.Sno AS Sno',
        'apply.ContacCaseNO AS ContacCaseNO',
        'apply.Relation AS Contactrelation',
        'apply.ContactName AS ContactName',
        'apply.Nationality AS MomNationality',
        'apply.MomIdno AS Kidmontherid',
        'apply.ContactTel AS ContactTel',
        'apply.CaseVerifyCode AS ContactTelVerify',
        'apply.ContacteMail AS ContacteMail',
        'apply.CaseVerifyCode AS CaseVerifyCode',
        'apply.isborn AS IsBorn',
        'apply.ChildName AS KidName',
        'apply.ChildIdno AS KidId',
        'apply.kid_no_census AS KidNoCensus',
        'CONVERT(VARCHAR(10),apply.KidsBD,126) AS kidbirthdate',
        'RTRIM(apply.parity) AS Parity',
        'apply.parity_num AS ParityNum',
        'RTRIM(apply.LivingCityCode) AS LivingCityCode',
        'RTRIM(apply.LivingAreaCode) AS LivingAreaCode',
        'RTRIM(apply.LivingAdress) AS LivingAdress',
        'RTRIM(apply.RegCityCode) AS RegCityCode',
        'RTRIM(apply.RegAreaCode) AS RegAreaCode',
        'RTRIM(apply.RegAddress) AS RegAddress',
        'CONVERT(VARCHAR(10),apply.CreateDT,126) AS CreateDT',
        'apply.ContactStatus AS ContactStatus',
        'apply.CloseReason AS CloseReason',
        'apply.TransferHospsCode AS TransferHospsCode',
        'apply.TransferHospsName AS TransferHospsName',
        'apply.TransferHospsDT AS TransferHospsDT',
        'apply.ProcessUnit AS ProcessUnit',
        'apply.ModifyDT AS ModifyDT',
        'apply.ModifyUser AS ModifyUser',
        'apply.ChildSex AS ChildSex',
        'apply.OldCaseId AS OldCaseId',
        'apply.ContactIdno AS ContactIdno',
        'CONVERT(VARCHAR(10),apply.ChildBrDt,126) AS ChildBrDt',
        'apply.caseType AS caseType',
        'apply.ChildName AS ChildName',
        'apply.IsActive AS IsActive',
        // 取得 CODE_DTL 的描述，並指定別名
        'code.CODE_DTL_DESC AS ContactStatusDesc',
        // PRIORITY_LIST
        'priority.PRIORITY_LIST_ID AS PriorityListId',
        'priority.SEQ AS Seq',
        'hosporgan.OrganCityCode AS hosp_city_area_a',
        'hosporgan.OrganAreaCode AS hosp_city_area_b',
        'priority.KIDS_HOPS_CODE AS KidsHopsCode',
        'priority.KIDS_HOPS_NAME AS KidsHopsName',
        'priority.KIDS_DOCTOR_CODE AS KidsDoctorCode',
        'priority.KIDS_DOCTOR_NAME AS KidsDoctorName',
        // CASE_ACCEPT_LIST
        'caseAccept.CASE_ACCEPT_LIST_ID AS CaseAcceptListId',
        'caseAccept.STATUS AS CaseAcceptStatus',
        'caseAccept.STATUS_OTHER AS StatusOther',
        'caseAccept.CREATED_BY_HEALTH AS CreatedByHealth',
        'caseStatusCode.CODE_DTL_DESC AS CaseAcceptStatusDesc',
      ])
      .where('apply.ContacCaseNO = :caseNumber', { caseNumber })
      .andWhere('priority.SEQ <= :seq', { seq: '4' })   //只取前3家
      .orderBy('priority.SEQ', 'ASC') // 按 SEQ 排序
      .getRawMany();

    const count = result.length;

    if (result.length <= 0) throw { success: true, message: 'no data', object: [] }

    const mainApplyData = result[0];

    const priorityData = result.reduce((acc: any, row: any) => {
      if (row.Seq) {
        // 如果是第4筆(衛生局媒合)就用 appli_ 前綴
        const prefix = row.Seq === 4 ? 'appli' : `p${row.Seq}`;

        acc[`${prefix}_hosp_city_area_a`] = row.hosp_city_area_a || '';
        acc[`${prefix}_hosp_city_area_b`] = row.hosp_city_area_b || '';
        acc[`${prefix}_hosp_code`] = row.KidsHopsCode || '';
        acc[`${prefix}_childDoc`] = row.KidsDoctorCode || '';
        acc[`${prefix}_application_status`] = row.CaseAcceptStatus || '';
        acc[`${prefix}_rejectionReasonDesc`] = row.StatusOther;
      }
      return acc;
    }, {});

    return {
      Sno: mainApplyData.Sno,
      IsActive: mainApplyData.IsActive,
      ContacCaseNO: mainApplyData.ContacCaseNO,
      contactRelation: mainApplyData.Contactrelation,
      contactName: mainApplyData.ContactName,
      momNationality: mainApplyData.MomNationality,
      momIdno: mainApplyData.Kidmontherid,
      contactIdno: mainApplyData.ContactIdno,
      contactTel: mainApplyData.ContactTel,
      contactTelVerify: mainApplyData.ContactTelVerify,
      contactEmail: mainApplyData.ContacteMail,
      caseVerifyCode: mainApplyData.CaseVerifyCode,
      isborn: mainApplyData.IsBorn,
      childBornDate: mainApplyData.ChildBrDt, //預產日期
      childName: mainApplyData.KidName,
      childId: mainApplyData.KidId,
      childBirthDate: mainApplyData.kidbirthdate,
      parity: mainApplyData.Parity,
      parity_num: mainApplyData.ParityNum,
      livingCityCode: mainApplyData.LivingCityCode,
      livingAreaCode: mainApplyData.LivingAreaCode,
      livingAdress: mainApplyData.LivingAdress,
      regCityCode: mainApplyData.RegCityCode,
      regAreaCode: mainApplyData.RegAreaCode,
      regAddress: mainApplyData.RegAddress,
      application_status: result[count - 1].CaseAcceptStatus,
      KidNoCensus: mainApplyData.KidNoCensus,
      CreateDT: mainApplyData.CreateDT,
      ContactStatus: mainApplyData.ContactStatus,
      CloseReason: mainApplyData.CloseReason,
      ProcessUnit: mainApplyData.ProcessUnit,
      ModifyDT: mainApplyData.ModifyDT,
      ModifyUser: mainApplyData.ModifyUser,
      OldCaseId: mainApplyData.OldCaseId,
      ChildSex: mainApplyData.ChildSex,
      CaseType: mainApplyData.caseType,
      LivingAdressZip: mainApplyData.LivingAdressZip,
      ContactStatusDesc: mainApplyData.ContactStatusDesc,
      PriorityListId: mainApplyData.PriorityListId,
      Seq: mainApplyData.Seq,
      CreatedByHealth: mainApplyData.CreatedByHealth,
      ...priorityData
    };
  }

  // 透過電話查詢
  async findPhonenumber(
    phonenumber: string,
    IsActive: string
  ): Promise<any> {

    //return this.applyJoinContactRepository
    //#region 
    const result = await this.applyJoinContactRepository
      .createQueryBuilder('apply')
      .leftJoinAndSelect(
        'CODE_DTL',
        'code',
        'apply.ContactStatus = code.CODE_NO AND code.CODE_ID = :codeId',
        {
          codeId: 'CONTACT_STATUS',
        },
      )
      .leftJoin(
        'PRIORITY_LIST',
        'priority',
        'apply.Sno = priority.APPLY_JOIN_CONTACT_ID',
      )
      .leftJoin(
        'CASE_ACCEPT_LIST',
        'caseAccept',
        'priority.PRIORITY_LIST_ID = caseAccept.PRIORITY_LIST_ID',
      )
      .leftJoin(
        'CODE_DTL',
        'caseStatusCode',
        'caseAccept.STATUS = caseStatusCode.CODE_NO AND caseStatusCode.CODE_ID = :caseAcceptStatusId',
        {
          caseAcceptStatusId: 'CONTACT_STATUS',
        },
      )
      .leftJoin(
        'HospitalOrgan',
        'hosporgan',
        'hosporgan.OrganCode = priority.KIDS_HOPS_CODE',
        {
          caseAcceptStatusId: 'CASE_ACCEPT_LIST_STATUS',
        },
      )
      .select([
        'apply.Sno AS Sno',
        'apply.ContacCaseNO AS ContacCaseNO',
        'apply.Relation AS Contactrelation',
        'apply.ContactName AS ContactName',
        'apply.Nationality AS MomNationality',
        'apply.MomIdno AS Kidmontherid',
        'apply.ContactTel AS ContactTel',
        'apply.CaseVerifyCode AS ContactTelVerify',
        'apply.ContacteMail AS ContacteMail',
        'apply.CaseVerifyCode AS CaseVerifyCode',
        'apply.isborn AS IsBorn',
        'apply.ChildName AS KidName',
        'apply.ChildIdno AS KidId',
        'apply.kid_no_census AS KidNoCensus',
        'CONVERT(VARCHAR(10),apply.KidsBD,126) AS kidbirthdate',
        'RTRIM(apply.parity) AS Parity',
        'apply.parity_num AS ParityNum',
        'RTRIM(apply.LivingCityCode) AS LivingCityCode',
        'RTRIM(apply.LivingAreaCode) AS LivingAreaCode',
        'RTRIM(apply.LivingAdress) AS LivingAdress',
        'RTRIM(apply.RegCityCode) AS RegCityCode',
        'RTRIM(apply.RegAreaCode) AS RegAreaCode',
        'RTRIM(apply.RegAddress) AS RegAddress',
        'CONVERT(VARCHAR(10),apply.CreateDT,126) AS CreateDT',
        'RTRIM(apply.ContactStatus) AS ContactStatus',
        'apply.CloseReason AS CloseReason',
        'apply.TransferHospsCode AS TransferHospsCode',
        'apply.TransferHospsName AS TransferHospsName',
        'apply.TransferHospsDT AS TransferHospsDT',
        'apply.ProcessUnit AS ProcessUnit',
        'apply.ModifyDT AS ModifyDT',
        'apply.ModifyUser AS ModifyUser',
        'apply.ChildSex AS ChildSex',
        'apply.OldCaseId AS OldCaseId',
        'apply.ContactIdno AS ContactIdno',
        'CONVERT(VARCHAR(10),apply.ChildBrDt,126) AS ChildBrDt',
        'apply.caseType AS caseType',
        'apply.ChildName AS ChildName',
        // 取得 CODE_DTL 的描述，並指定別名
        'code.CODE_DTL_DESC AS ContactStatusDesc',
        // PRIORITY_LIST
        'priority.PRIORITY_LIST_ID AS PriorityListId',
        'priority.SEQ AS Seq',
        'hosporgan.OrganCityCode AS hosp_city_area_a',
        'hosporgan.OrganAreaCode AS hosp_city_area_b',
        'priority.KIDS_HOPS_CODE AS KidsHopsCode',
        'priority.KIDS_HOPS_NAME AS KidsHopsName',
        'priority.KIDS_DOCTOR_CODE AS KidsDoctorCode',
        'priority.KIDS_DOCTOR_NAME AS KidsDoctorName',
        // CASE_ACCEPT_LIST
        'caseAccept.STATUS AS CaseAcceptStatus',
        'caseAccept.STATUS_OTHER AS StatusOther',
        'caseAccept.CREATED_BY_HEALTH AS CreatedByHealth',
        'caseStatusCode.CODE_DTL_DESC AS CaseAcceptStatusDesc',
      ])
      .where('apply.contactTel = :phonenumber', { phonenumber })
      .andWhere('apply.IsActive = :IsActive', { IsActive })
      .getRawMany();
    //#endregion

    // 查詢舊系統
    const oldDbResult = this.formsHeadRepository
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
        `'2' AS ContactStatus`,
        'NULL AS CloseReason',
        'fh.TransMedicalInstitutionCode AS TransferHospsCode',
        'NULL AS TransferHospsName',
        'NULL AS TransferHospsDT',
        'NULL AS ProcessUnit',
        'CONVERT(VARCHAR(10), fh.getCaseDate, 126) AS ModifyDT',
        'CONVERT(VARCHAR(10), c.CaseEndDate, 126) AS EndDT',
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
      .where(`fh.ContactTel = '${phonenumber}' AND c.CaseEndDate IS NULL`)
      .orderBy('fh.CreateDate', 'DESC')
      .getRawMany(); // 執行查詢並獲取結果

    // 查詢 CityArea 清單
    const cityAreaList = await this.applyJoinContactRepository.query(`
    select 
    AreaCode,
    AreaName
    from 
    CityArea
    `);

    // code_dtl 
    const codedtl = await this.applyJoinContactRepository.query(`
    select 
    code_id,
    code_no,
    code_dtl_desc
    from 
    CODE_DTL 
    where 
    code_id in ('CASE_ACCEPT_LIST_STATUS', 'CONTACT_STATUS')
    `);

    const processedOldDbResult = (await oldDbResult).map(record => {
      const matchingAreaA = cityAreaList.find(area => area.AreaName === record.hosp_city_area_a);
      const matchingAreaB = cityAreaList.find(area => area.AreaName === record.hosp_city_area_b);

      if (matchingAreaA) {
        record.hosp_city_area_a = matchingAreaA.AreaCode;
      }
      if (matchingAreaB) {
        record.hosp_city_area_b = matchingAreaB.AreaCode;
      }

      const liveA = cityAreaList.find(area => area.AreaName === record.LivingCityCode);
      const liveB = cityAreaList.find(area => area.AreaName === record.LivingAreaCode);

      if (liveA) {
        record.LivingCityCode = liveA.AreaCode;
      }
      if (liveB) {
        record.LivingAreaCode = liveB.AreaCode;
      }

      const CONTACT_STATUS = codedtl.find(item =>
        item.code_no === record.ContactStatusDesc &&
        item.code_id === 'CONTACT_STATUS'
      );
      const CASE_ACCEPT_LIST_STATUS = codedtl.find(item =>
        item.code_no === record.CaseAcceptStatusDesc &&
        item.code_id === 'CASE_ACCEPT_LIST_STATUS'
      );

      if (CONTACT_STATUS) {
        record.ContactStatusDesc = CONTACT_STATUS.code_dtl_desc;
      }
      if (CASE_ACCEPT_LIST_STATUS) {
        record.CaseAcceptStatusDesc = CASE_ACCEPT_LIST_STATUS.code_dtl_desc;
      }

      return record;
    });


    // 將多筆 CaseVerifyCode 全部收集
    const caseverifyCodes = result.map((item) => item.CaseVerifyCode || null);

    // 處理 OldDbResult 中每一筆資料，並動態獲取 EmailKey
    const emailKeys = await Promise.all(
      (await processedOldDbResult).map(async (item) => {
        return await this.getUserkey(item.ContacCaseNO); // 獲取每一筆資料的 UserKey
      })
    );

    // 使用 map 處理每一筆資料，對所有資料進行解密和更新
    let updatedOldDbResult = (await processedOldDbResult).map((item, index) => {
      const caseVerifyCode = caseverifyCodes[index] || null; // 取對應的 CaseVerifyCode
      const emailKey = emailKeys[index] || null; // 取對應的 EmailKey


      return {
        ...item, // 保留原有資料
        ContactTelVerify: caseVerifyCode, // 動態更新 CaseVerifyCode
        CaseVerifyCode: caseVerifyCode, // 動態更新 CaseVerifyCode
        Kidmontherid: item.Kidmontherid ? this.AES_Decrypt(item.Kidmontherid, 'CIli1h1||i!!l--d') : item.Kidmontherid,
        ContacteMail: item.ContacteMail ? this.AES_Decrypt(item.ContacteMail, emailKey || '') : item.ContacteMail,
        KidId: item.KidId ? this.AES_Decrypt(item.KidId, 'CIli1h1||i!!l--d') : item.KidId,
        ContactIdno: item.ContactIdno ? this.AES_Decrypt(item.ContactIdno, 'CIli1h1||i!!l--d') : item.ContactIdno,
      };
    });

    // 先從資料庫查詢 GetCaseDate 不等於NULL 的案件
    const excludedForms = await this.formsHeadRepository.find({
      where: {
        GetCaseDate: IsNull()
      },
      select: ['ID'] // 只選取需要的欄位以提升效能
    });

    const excludedCaseIds = excludedForms.map(form => form.ID);

    // 過濾舊系統案件
    updatedOldDbResult = updatedOldDbResult.filter((option) => {
      const isDuplicate = result.find((newItem) => newItem.OldCaseId === option.OldCaseId);
      const isExcluded = excludedCaseIds.includes(option.ContacCaseNO);
      return !isDuplicate && !isExcluded; // 只保留沒有重複的資料
    });

    // 找出新系統已完成收案的案子
    const filteredResult = result.filter(option =>
      option.ContactStatus === '2' && option.CaseAcceptStatus === '2'
    );

    // 過濾新系統案件
    const updatedNewDbResult = result.filter((option) => {
      const isDuplicate = filteredResult.find((item) => item.ContacCaseNO === option.ContacCaseNO);
      return !isDuplicate; // 只保留沒有重複的資料
    });


    // 合併新舊系統的結果
    const combinedResults = [...updatedNewDbResult, ...updatedOldDbResult];

    if (combinedResults.length <= 0) {
      throw new BadRequestException('沒有資料');
    }

    // 根據 ContacCaseNO 分組,找出每組中 Seq 最大且 CaseAcceptStatus 不為空的資料
    const latestResults = Object.values(
      combinedResults.reduce<Record<string, any>>((acc, current) => {
        const existingCase = acc[current.ContacCaseNO];

        // 是否為有效的 CaseAcceptStatus（排除空值，代表已媒合或拒收）
        const isValidStatus = current.CaseAcceptStatus !== null &&
          current.CaseAcceptStatus !== undefined &&
          current.CaseAcceptStatus !== '';

        if (!existingCase) {
          const sameGroupCases = combinedResults.filter(item =>
            item.ContacCaseNO === current.ContacCaseNO
          );

          const hasMatchInProgress = sameGroupCases.some(item => item.CaseAcceptStatus === '1');
          const hasNotYetMatched = sameGroupCases.some(item => item.CaseAcceptStatus === '');

          const allowModify = hasMatchInProgress && hasNotYetMatched ? '1' : '0';

          acc[current.ContacCaseNO] = {
            ...current,
            AllowModify: allowModify,
          };
        } else if (isValidStatus && Number(current.Seq) > Number(existingCase.Seq)) {
          acc[current.ContacCaseNO] = {
            ...current,
            AllowModify: existingCase.AllowModify, // 繼承第一筆決定的 AllowModify 結果
          };
        }

        return acc;
      }, {})
    );

    // const latestResults = Object.values(
    //   combinedResults.reduce<Record<string, any>>((acc, current) => {
    //     const existingCase = acc[current.ContacCaseNO];

    //     // 檢查是否符合條件: CaseAcceptStatus 不為空
    //     const isValidStatus = current.CaseAcceptStatus !== null &&
    //       current.CaseAcceptStatus !== undefined &&
    //       current.CaseAcceptStatus !== '';

    //     // 如果是新的 ContacCaseNO
    //     if (!existingCase) {
    //       const sameGroupCases = combinedResults.filter(item =>
    //         item.ContacCaseNO === current.ContacCaseNO
    //       );

    //       const hasOneCase = sameGroupCases.some(item => item.CaseAcceptStatus === '1');

    //       acc[current.ContacCaseNO] = {
    //         ...current,
    //         AllowModify: hasOneCase ? '1' : '0',
    //       };
    //     } else if (isValidStatus && Number(current.Seq) > Number(existingCase.Seq)) {
    //       // 更新現有資料
    //       acc[current.ContacCaseNO] = {
    //         ...current,
    //         AllowModify: existingCase.flag,
    //       };
    //     }

    //     return acc;
    //   }, {})
    // );

    const conformResults = Object.values(
      latestResults.reduce<Record<string, any>>((acc, current) => {
        // 建立分組鍵
        const groupKey = `${current.kidbirthdate}|${current.ChildBrDt}|${current.ContacteMail}|${current.Parity}|${current.ParityNum}`;

        // 如果該分組尚未存在，或該組內的 CreateDT 比目前的舊，則更新
        if (!acc[groupKey] || new Date(current.CreateDT) > new Date(acc[groupKey].CreateDT)) {
          acc[groupKey] = current;
        }

        return acc;
      }, {})
    );

    // 使用 map 處理合併後的資料，確保所有資料處理完整
    return conformResults.map((mainApplyData) => {
      const priorityList = combinedResults.reduce((acc, row) => {
        if (row.ContacCaseNO === mainApplyData.ContacCaseNO) {
          // 檢查是否為舊系統資料
          let isOldSystem = false;
          if (row.ContacCaseNO === row.OldCaseId) {
            isOldSystem = true
          }

          acc.push({
            PriorityListId: row.PriorityListId,
            Seq: isOldSystem ? 1 : row.Seq,
            hosp_city_area_a: row.hosp_city_area_a,
            hosp_city_area_b: row.hosp_city_area_b,
            hosp_code: row.KidsHopsCode,
            hosp_name: row.KidsHopsName,
            childDoc: row.KidsDoctorCode,
            childDocName: row.KidsDoctorName,
            application_status: row.CaseAcceptStatus,
            application_status_desc: row.CaseAcceptStatusDesc,
            rejectionReasonDesc: row.StatusOther,
            CreatedByHealth: row.CreatedByHealth,
          });
        }
        return acc;
      }, []);

      return {
        Sno: mainApplyData.Sno,
        ContacCaseNO: mainApplyData.ContacCaseNO,
        contactRelation: mainApplyData.Contactrelation,
        contactName: mainApplyData.ContactName,
        momNationality: mainApplyData.MomNationality,
        momIdno: mainApplyData.Kidmontherid,
        contactTel: mainApplyData.ContactTel,
        contactTelVerify: mainApplyData.ContactTelVerify,
        contactEmail: mainApplyData.ContacteMail,
        caseVerifyCode: mainApplyData.CaseVerifyCode,
        isborn: mainApplyData.IsBorn,
        childBornDate: mainApplyData.ChildBrDt,
        childName: mainApplyData.KidName,
        childId: mainApplyData.KidId,
        childBirthDate: mainApplyData.kidbirthdate,
        parity: mainApplyData.Parity,
        parity_num: mainApplyData.ParityNum,
        livingCityCode: mainApplyData.LivingCityCode,
        livingAreaCode: mainApplyData.LivingAreaCode,
        livingAdress: mainApplyData.LivingAdress,
        regCityCode: mainApplyData.RegCityCode,
        regAreaCode: mainApplyData.RegAreaCode,
        regAddress: mainApplyData.RegAddress,
        hosp_city_area_a: mainApplyData.hosp_city_area_a,
        hosp_city_area_b: mainApplyData.hosp_city_area_b,
        hosp_code: mainApplyData.KidsHopsCode,
        hosp_name: mainApplyData.KidsHopsName,
        childDoc: mainApplyData.KidsDoctorCode,
        childDocName: mainApplyData.KidsDoctorName,
        application_status: mainApplyData.CaseAcceptStatus,
        application_status_desc: mainApplyData.CaseAcceptStatusDesc,
        rejectionReasonDesc: mainApplyData.StatusOther,
        KidNoCensus: mainApplyData.KidNoCensus,
        CreateDT: mainApplyData.CreateDT,
        ContactStatus: mainApplyData.ContactStatus,
        CloseReason: mainApplyData.CloseReason,
        ProcessUnit: mainApplyData.ProcessUnit,
        ModifyDT: mainApplyData.ModifyDT,
        ModifyUser: mainApplyData.ModifyUser,
        OldCaseId: mainApplyData.OldCaseId,
        ContactIdno: mainApplyData.ContactIdno,
        ChildSex: mainApplyData.ChildSex,
        CaseType: mainApplyData.caseType,
        LivingAdressZip: mainApplyData.LivingAdressZip,
        ContactStatusDesc: mainApplyData.ContactStatusDesc,
        SEQ: mainApplyData.Seq,
        AllowModify: mainApplyData.AllowModify,
        PriorityList: priorityList,
      };
    });
  }

  // 後台管理查詢清單
  async search(searchParams: any) {
    const query = this.applyJoinContactRepository
      .createQueryBuilder('apply')
      .leftJoin(
        'CASE_ACCEPT_LIST',
        'caseAccept',
        'apply.Sno = caseAccept.APPLY_JOIN_CONTACT_ID'
      )
      .leftJoin(
        'PRIORITY_LIST',
        'priority',
        'caseAccept.PRIORITY_LIST_ID = priority.PRIORITY_LIST_ID'
      )
      .leftJoinAndSelect(
        'CODE_DTL',
        'code',
        'apply.ContactStatus = code.CODE_NO AND code.CODE_ID = :codeId1',
        {
          codeId1: 'CONTACT_STATUS',
        },
      )
      .leftJoinAndSelect(
        'CODE_DTL',
        'code1',
        '"caseAccept".STATUS = code1.CODE_NO AND code1.CODE_ID = :codeId2',
        {
          codeId2: 'CASE_ACCEPT_LIST_STATUS',
        },
      )
      .leftJoin(
        'HospitalOrgan',
        'HospitalO',
        'priority.KIDS_HOPS_CODE = HospitalO.OrganCode'
      )
      .select([
        // 明確指定欄位別名，避免自動添加 apply_ 前綴
        'apply.Sno AS Sno',
        'apply.ContactName AS ContactName',
        'apply.ContactTel AS ContactTel',
        'apply.ContacteMail AS ContacteMail',
        'apply.ContacCaseNO AS ContacCaseNO',
        'apply.CaseVerifyCode AS CaseVerifyCode',
        'apply.caseType AS caseType',
        'COALESCE(apply.KidsBD, apply.ChildBrDt) AS KidsBD',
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
        'apply.IsActive AS IsActive',
        'priority.SEQ AS SEQ',
        // 取得 CODE_DTL 的描述，並指定別名
        'code.CODE_DTL_DESC AS ContactStatusDesc',
        // 取得 CODE_DTL 的描述，並指定別名
        'code1.CODE_DTL_DESC AS STATUS_DESC',
        'code1.CODE_NO AS STATUS',
        // 從 PRIORITY_LIST 取得 KIDS_HOPS_NAME
        'priority.KIDS_HOPS_NAME AS KidsHopsName',
        // 新增 CASE_ACCEPT_LIST.STATUS_OTHER
        'caseAccept.STATUS_OTHER AS STATUS_OTHER',
        // 新增 HOSP_cITY_AREA_A
        'HospitalO.OrganCityCode AS HospCityCode',
        // 新增 HOSP_cITY_AREA_B
        'HospitalO.OrganAreaCode AS HospAreaCode',
        'caseAccept.CASE_ACCEPT_LIST_ID AS CaseAcceptListId'
      ]);

    // 排除STATUS為空或NULL的資料(0:系統管理員 1:衛生局 2: 醫療院所)
    if (searchParams.ProcessUnit === '2') {
      query.andWhere('caseAccept.STATUS IS NOT NULL AND caseAccept.STATUS != \'\'');
    }

    // 家長居住市
    if (searchParams.city_area_a) {
      query.andWhere('apply.LivingCityCode = :LivingCityCode', {
        LivingCityCode: searchParams.city_area_a,
      });
    }

    // 家長居住區
    if (searchParams.city_area_b) {
      query.andWhere('apply.LivingAreaCode = :LivingAreaCode', {
        LivingAreaCode: searchParams.city_area_b,
      });
    }

    // 醫療院所縣市
    if (searchParams.match_hosp_city_area_a) {
      query.andWhere('((HospitalO.OrganCityCode = :HospCityCode) OR (priority.SEQ = :prioritySeq AND apply.LivingCityCode = :LivingCityCode))', {
        HospCityCode: searchParams.match_hosp_city_area_a,
        prioritySeq: '4',
        LivingCityCode: searchParams.match_hosp_city_area_a,
      });
    }

    // 醫療院所地區
    if (searchParams.match_hosp_city_area_b) {
      query.andWhere('HospitalO.OrganAreaCode = :HospAreaCode', {
        HospAreaCode: searchParams.match_hosp_city_area_b,
      });
    }

    // 醫療院所名稱(0:系統管理員 1:衛生局 2: 醫療院所)
    if (searchParams.ProcessUnit === '1') {
      if (searchParams.match_hosp_code) {
        query.andWhere('priority.KIDS_HOPS_CODE = :KidsHopsCode', {
          KidsHopsCode: searchParams.match_hosp_code,
        });
      }
    } else if (searchParams.ProcessUnit === '2') {
      if (searchParams.role_type === '6') {
        if (searchParams.match_hosp_code) {
          query.andWhere('priority.KIDS_HOPS_CODE = :KidsHopsCode', {
            KidsHopsCode: searchParams.match_hosp_code,
          });
          if (searchParams.useraccount) {
            query.andWhere('priority.KIDS_DOCTOR_CODE = :KidsDoctorCode', {
              KidsDoctorCode: searchParams.useraccount,
            });
          }
        }
      } else if (searchParams.role_type === '5') {
        if (searchParams.match_hosp_code) {
          query.andWhere('priority.KIDS_HOPS_CODE = :KidsHopsCode', {
            KidsHopsCode: searchParams.match_hosp_code,
          });
        }
      }
    } else if (searchParams.ProcessUnit === '0') {
      if (searchParams.match_hosp_code) {
        query.andWhere('priority.KIDS_HOPS_CODE = :KidsHopsCode', {
          KidsHopsCode: searchParams.match_hosp_code,
        });
      }
    }

    // 幼兒出生日期
    if (searchParams.child_born_sdate && searchParams.child_born_edate) {
      query.andWhere(`
          CAST(apply.KidsBD AS datetime) >= DATEADD(HOUR, 8, :child_born_sdate) AND 
          CAST(apply.KidsBD AS datetime) < DATEADD(DAY, 1, DATEADD(HOUR, 8, :child_born_edate))
      `, {
        child_born_sdate: searchParams.child_born_sdate,
        child_born_edate: searchParams.child_born_edate
      });
    }

    // 申請日期
    if (searchParams.application_sdate && searchParams.application_edate) {
      query.andWhere(`
          CAST(apply.CreateDT AS datetime) >= DATEADD(HOUR, 8, :application_sdate) AND 
          CAST(apply.CreateDT AS datetime) < DATEADD(DAY, 1, DATEADD(HOUR, 8, :application_edate))
      `, {
        application_sdate: searchParams.application_sdate,
        application_edate: searchParams.application_edate
      });
    }

    // 聯絡人證字號
    if (searchParams.parents_idno) {
      query.andWhere('apply.ContactIdno = :ContactIdno', {
        ContactIdno: searchParams.parents_idno,
      });
    }

    // 案件編號
    if (searchParams.caseno) {
      query.andWhere('apply.ContacCaseNO = :ContacCaseNO', {
        ContacCaseNO: searchParams.caseno,
      });
    }

    // 單胞胎/雙胞胎
    if (searchParams.parity) {
      query.andWhere('apply.parity = :parity', {
        parity: searchParams.parity,
      });
    }

    // 胎次
    if (searchParams.parity_num) {
      query.andWhere('apply.parity_num = :parity_num', {
        parity_num: searchParams.parity_num,
      });
    }

    // 媒合狀態
    if (searchParams.reserve_status && searchParams.reserve_status.length > 0) {
      query.andWhere('apply.ContactStatus IN (:...reserve_status)', {
        reserve_status: searchParams.reserve_status,
      });
    }


    // 收案狀態
    if (searchParams.ccase_status && searchParams.ccase_status.length > 0) {
      query.andWhere('caseAccept.STATUS IN (:...ccase_status)', {
        ccase_status: searchParams.ccase_status,
      });
    }


    // 案件種類
    if (searchParams.case_kind && searchParams.case_kind.length > 0) {
      query.andWhere('apply.caseType IN (:...case_kind)', {
        case_kind: searchParams.case_kind,
      });
    }

    // 聯絡人電話
    if (searchParams.contact_tel) {
      query.andWhere('apply.ContactTel = :ContactTel', {
        ContactTel: searchParams.contact_tel,
      });
    }

    // 聯絡人信箱
    if (searchParams.contact_email) {
      query.andWhere('apply.ContacteMail = :ContacteMail', {
        ContacteMail: searchParams.contact_email,
      });
    }

    // 媽媽身份證字號
    if (searchParams.mom_id) {
      query.andWhere('apply.MomIdno = :MomIdno', {
        MomIdno: searchParams.mom_id,
      });
    }

    // 幼兒身份證字號
    if (searchParams.child_id) {
      query.andWhere('apply.ChildIdno = :ChildIdno', {
        ChildIdno: searchParams.child_id,
      });
    }

    // 案件狀態
    if (searchParams.IsActive && searchParams.IsActive.length > 0) {
      query.andWhere('apply.IsActive IN (:...IsActive)', {
        IsActive: searchParams.IsActive,
      });
    }

    // 志願序
    if (searchParams.SEQ && searchParams.SEQ.length > 0) {
      query.andWhere('priority.SEQ IN (:...SEQ)', {
        SEQ: searchParams.SEQ,
      });
    }

    // 使用指定的別名進行排序
    query.orderBy('ContacCaseNO', 'DESC');

    const result = await query.getRawMany();
    return result;

  }

  // 查詢舊系統資料
  public async findOldCaseData(searchParams: any) {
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
        'CONVERT(VARCHAR(10), fh.GetCaseDate, 126) AS ModifyDT',
        'CONVERT(VARCHAR(10), c.CaseEndDate, 120) AS EndDT',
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
      .orderBy('fh.CreateDate', 'DESC');

    // 已收案
    if (searchParams.AcceptedCase) {
      query.andWhere('fh.GetCaseDate IS NOT NULL');
    }

    // 已結案
    if (searchParams.ClosedCase) {
      query.andWhere('c.CaseEndDate IS NOT NULL');
    }

    // 未結案
    if (searchParams.NotClosedCase) {
      query.andWhere('c.CaseEndDate IS NULL');
    }

    // 案件編號
    if (searchParams.OldCaseID) {
      query.andWhere('CONVERT(NVARCHAR(36), fh.ID) = :OldCaseID', {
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

    // 是否為多胞胎(1單胞胎 2多胞胎)
    if (searchParams.Parity) {
      query.andWhere('fh.MultipleBirths = :Parity', {
        Parity: searchParams.Parity,
      });
    }

    // 胎次
    if (searchParams.ParityNum != null) {
      query.andWhere("TRY_CAST(ISNULL(fh.Fetus, '0') AS INT) = :ParityNum", {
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

    // 幼兒出生日期
    if (searchParams.BirthDay) {
      const birthDateOnly = dayjs(searchParams.BirthDay).format('YYYY-MM-DD');

      query.andWhere('CAST(fh.BirthDay AS DATE) = :BirthDay', {
        BirthDay: birthDateOnly,
      });
    }

    //------以下2025/6/17新增 ------//

    // 聯絡人姓名
    if (searchParams.ContactName) {
      query.andWhere('fh.ContactName = :ContactName', {
        ContactName: searchParams.ContactName,
      });
    }

    // 聯絡人電話
    if (searchParams.contact_tel) {
      query.andWhere('fh.ContactTel = :ContactTel', {
        ContactTel: searchParams.contact_tel,
      });
    }

    // 幼兒姓名
    if (searchParams.KidName) {
      query.andWhere('fh.Name = :KidName', {
        KidName: searchParams.KidName,
      });
    }

    // 申請日期
    if (searchParams.CreateDT) {
      const createDateOnly = dayjs(searchParams.CreateDT).format('YYYY-MM-DD');

      query.andWhere('CAST(fh.CreateDate AS DATE) = :CreateDT', {
        CreateDT: createDateOnly,
      });
    }

    // 聯絡人身份證字號
    if (searchParams.ContactIdno) {
      query.andWhere('fh.GuardianScCode = :ContactIdno', {
        ContactIdno: searchParams.ContactIdno,
      });
    }

    // 取得新系統資料
    const oldCaseResult = await query.getRawMany();

    // 返回解密後的舊資料和新資料
    return oldCaseResult;
  }

  // 醫療院所/衛生局回寫
  async updateApplyJoinContactCaseAcceptList(
    data: any,
  ): Promise<void> {

    // 找出 ApplyJoinContact 對應的 Sno
    const applyJoinContact = await this.applyJoinContactRepository.findOneBy({
      ContacCaseNO: data.ContacCaseNO,
    });

    if (!applyJoinContact) {
      throw new Error(`找不到案 ${data.ContacCaseNO} .`);
    }

    const existingPriorityList = await this.PriorityListRepository.findOneBy({
      APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
      KIDS_HOPS_CODE: data.hosp_code,
      KIDS_DOCTOR_CODE: data.childDoc,
      ...(data.appli_childDoc ? { SEQ: 4 } : {}),
    });

    if (!existingPriorityList) {
      throw new Error(`找不到案 ${data.ContacCaseNO} .`);
    }

    // 計算 caseAcceptList 的 VERSION
    const existingCaseAcceptList = await this.caseAcceptListRepository.findOneBy({
      PRIORITY_LIST_ID: existingPriorityList.PRIORITY_LIST_ID,
    });

    const newVersion = existingCaseAcceptList ? existingCaseAcceptList.VERSION + 1 : 1;

    const account = await this.accountRepository.findOneBy({
      USERNAME: data.useraccount,
    });

    if (!account) {
      throw new Error(`Account with USERNAME ${data.childDoc} not found.`);
    }

    const createdBy = account.ACCOUNT_ID;
    const modifyUser = account.C_NAME;

    const CaseAcceptListData: any = {
      VERSION: newVersion,
      //CREATED_BY: createdBy,
      //DATE_CREATED: new Date(),
      LAST_UPDATED_BY: createdBy,
      LAST_UPDATED: new Date(),
      APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
      PRIORITY_LIST_ID: existingPriorityList.PRIORITY_LIST_ID,
      STATUS: data.application_status, // CASE_ACCEPT_LIST_STATUS
      STATUS_OTHER: data.newRejectionReasonDesc || null
    }

    // 儲存資料至 CaseAcceptList 表
    await this.caseAcceptListRepository.update(
      {
        PRIORITY_LIST_ID: existingCaseAcceptList.PRIORITY_LIST_ID,
        APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
      },
      {
        ...CaseAcceptListData,
      },
    );

    if (data.unit_id === 0) {
      const ApplyJoinContactData: any = {
        ModifyDT: new Date(),
        ModifyUser: modifyUser,
        ContactName: data.contactName,
        ContactTel: data.contactTel,
        ContacteMail: data.contactEmail,
        KidsBD: data.childBirthDate,
        ChildBrDt: data.ChildBrDt,
        LivingCityCode: data.livingCityCode,
        LivingAreaCode: data.livingAreaCode,
        LivingAdress: data.livingAdress,
        RegCityCode: data.regCityCode,
        RegAreaCode: data.regAreaCode,
        RegAddress: data.regAddress,
        ChildName: data.childName,
        ChildIdno: data.childId,
        parity: data.parity,
        parity_num: data.parity_num,
        isborn: data.isborn,
      }

      Object.entries(ApplyJoinContactData).forEach(([key, value]) => {
        if (value === undefined) {
          ApplyJoinContactData[key] = null;
        }
      });

      // 儲存資料至 ApplyJoinContact 表
      await this.applyJoinContactRepository.update(
        {
          Sno: existingCaseAcceptList.APPLY_JOIN_CONTACT_ID,
        },
        {
          ...ApplyJoinContactData,
        }
      );
    }

    if (data.application_status === '3') { // 同意收案
      const ApplyJoinContactData: any = {
        ModifyDT: new Date(),
      }
      // 儲存資料至 ApplyJoinContact 表
      await this.applyJoinContactRepository.update(
        {
          Sno: existingCaseAcceptList.APPLY_JOIN_CONTACT_ID,
        },
        {
          ...ApplyJoinContactData,
        }
      );

      if (existingPriorityList.SEQ === 4) {
        const PriorityListData: any = {
          LAST_UPDATED: new Date(),
          KIDS_HOPS_CODE: data.appli_hosp_code,
          KIDS_HOPS_NAME: data.appli_hosp_name,
          KIDS_DOCTOR_CODE: data.appli_childDoc,
          KIDS_DOCTOR_NAME: data.appli_doc_name,
        }
        // 儲存資料至 PriorityList 表
        await this.PriorityListRepository.update(
          {
            PRIORITY_LIST_ID: existingPriorityList.PRIORITY_LIST_ID,
          },
          {
            ...PriorityListData,
          }
        );
      }
    } else if (data.application_status === '4') { // 不同意收案，換下一家意願診所
      // 找出下一家
      const SEQNumber = existingPriorityList?.SEQ + 1;
      if (SEQNumber) {

        const existingPriorityList = await this.PriorityListRepository.findOneBy({
          APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
          SEQ: SEQNumber,
        });

        if (existingPriorityList) {
          await this.caseAcceptListRepository.update(
            {
              PRIORITY_LIST_ID: existingPriorityList.PRIORITY_LIST_ID,
              APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
            },
            {
              STATUS: '1' //CASE_ACCEPT_LIST_STATUS
            },
          );
        } else {
          // 沒有下一家 > 新增一筆資料待衛生局媒合          
          // 儲存 PriorityList
          const priorityListData: Partial<PriorityList> = {
            VERSION: 1,
            CREATED_BY: 1,  //由民眾端寫入都帶入1使用者
            DATE_CREATED: new Date(),
            LAST_UPDATED_BY: 1,  //由民眾端寫入都帶入1使用者
            LAST_UPDATED: new Date(),
            APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
            KIDS_HOPS_CODE: data.appli_hosp_code,
            KIDS_HOPS_NAME: data.appli_hosp_name,
            KIDS_DOCTOR_CODE: data.appli_childDoc,
            KIDS_DOCTOR_NAME: data.appli_doc_name,
            SEQ: 4, // Plan 的順序 (1, 2, 3) 4:衛生局媒合
          };

          const savedPriorityList = await this.PriorityListRepository.save(priorityListData);

          // 儲存 CASE_ACCEPT_LIST
          const caseAcceptListData: Partial<CaseAcceptList> = {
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

          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const savedcaseAcceptListData = await this.caseAcceptListRepository.save(caseAcceptListData);
        }
      }
    }
  }

  // 醫療院所/衛生局回寫(Admin)
  async updateApplyJoinContactCaseAcceptListAdmin(data: any): Promise<{
    success: boolean;
    results: {
      target: string;
      success: boolean;
      message: string;
    }[];
  }> {
    const results: {
      target: string;
      success: boolean;
      message: string;
    }[] = [];

    // 查詢出 ACCOUNT_ID
    const account = await this.accountRepository.findOneBy({
      USERNAME: data.useraccount,
    });

    if (!account) {
      results.push({
        target: 'account',
        success: false,
        message: `找不到使用者 ${data.useraccount}`,
      });
    } else {
      const ModifyUser = account.ACCOUNT_ID;

      const applyJoinContact = await this.applyJoinContactRepository.findOneBy({
        ContacCaseNO: data.ContacCaseNO,
      });

      if (!applyJoinContact) {
        results.push({
          target: 'applyJoinContact',
          success: false,
          message: `找不到案 ${data.ContacCaseNO}`,
        });
        return { success: false, results };
      } else {
        // 變更家長幼兒資料
        if (data.editContactData) {
          try {
            const applydata = applyJoinContact
            applydata.Relation = data.contactRelation;
            applydata.ContactName = data.contactName;
            applydata.ContactIdno = data.contactIdno;
            applydata.Nationality = data.momNationality;
            applydata.MomIdno = data.momIdno;
            applydata.ContactTel = data.contactTel;
            applydata.ContacteMail = data.contactEmail;
            applydata.isborn = data.isborn;
            applydata.ChildName = data.childName;
            applydata.ChildSex = data.ChildSex;
            applydata.ChildIdno = data.childId;
            applydata.ChildBrDt = data.ChildBrDt;
            applydata.KidsBD = data.childBirthDate;
            applydata.parity = data.parity;
            applydata.parity_num = data.parity_num;
            applydata.LivingCityCode = data.livingCityCode;
            applydata.LivingAreaCode = data.livingAreaCode;
            applydata.LivingAdress = data.livingAdress;
            applydata.RegCityCode = data.regCityCode;
            applydata.RegAreaCode = data.regAreaCode;
            applydata.RegAddress = data.regAddress;
            applydata.ModifyDT = new Date();
            applydata.ModifyUser = data.useraccount;
            applydata.kid_no_census = data.KidNoCensus;

            await this.applyJoinContactRepository.save(applydata);

            results.push({
              target: 'editContactData',
              success: true,
              message: `成功更新 家長幼兒資料`,
            });
          } catch (error) {
            results.push({
              target: 'editContactData',
              success: false,
              message: `家長幼兒資料更新失敗：${error.message}`,
            });
          }
        }

        // 變更專責醫師優先序資料
        if (data.editReserveData) {
          try {
            // PriorityList_1 資料更新
            if (data.p1_childDoc) {
              const PriorityList1 = await this.PriorityListRepository.findOneBy({
                APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
                SEQ: 1,
              });

              if (!PriorityList1) {
                results.push({
                  target: 'editReserveData',
                  success: false,
                  message: `找不到 PriorityList_1 資料`,
                });
              } else {
                // 更新 PriorityList1
                const newVersion = (PriorityList1.VERSION ?? 0) + 1;

                PriorityList1.KIDS_HOPS_CODE = data.p1_hosp_code;
                PriorityList1.KIDS_HOPS_NAME = data.p1_hosp_Name;
                PriorityList1.KIDS_DOCTOR_CODE = data.p1_childDoc;
                PriorityList1.KIDS_DOCTOR_NAME = data.p1_childDocName;
                PriorityList1.LAST_UPDATED = new Date();
                PriorityList1.LAST_UPDATED_BY = ModifyUser;
                PriorityList1.VERSION = newVersion;

                await this.PriorityListRepository.save(PriorityList1);

                results.push({
                  target: 'editReserveData',
                  success: true,
                  message: `成功更新 PriorityList_1 優先序資料`,
                });

                const CaseAcceptList1 = await this.caseAcceptListRepository.findOneBy({
                  APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
                  PRIORITY_LIST_ID: PriorityList1.PRIORITY_LIST_ID,
                });

                // 更新 CaseAcceptList1
                if (!CaseAcceptList1) {
                  results.push({
                    target: 'editReserveData',
                    success: false,
                    message: `找不到 CaseAcceptList_1 資料`,
                  });
                } else {
                  const newVersion = (CaseAcceptList1.VERSION ?? 0) + 1;

                  CaseAcceptList1.STATUS = data.p1_application_status;
                  CaseAcceptList1.STATUS_OTHER = data.p1_rejectionReasonDesc;
                  CaseAcceptList1.LAST_UPDATED = new Date();
                  CaseAcceptList1.LAST_UPDATED_BY = ModifyUser;
                  CaseAcceptList1.VERSION = newVersion;

                  await this.caseAcceptListRepository.save(CaseAcceptList1);

                  results.push({
                    target: 'editReserveData',
                    success: true,
                    message: `成功更新 CaseAcceptList_1 優先序資料`,
                  });
                }
              }
            }

            // PriorityList_2 資料更新
            if (data.p2_childDoc) {
              const PriorityList2 = await this.PriorityListRepository.findOneBy({
                APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
                SEQ: 2,
              });

              if (!PriorityList2) {
                results.push({
                  target: 'editReserveData',
                  success: false,
                  message: `找不到 PriorityList_2 資料`,
                });
              } else {
                // 更新 PriorityList2
                const newVersion = (PriorityList2.VERSION ?? 0) + 1;

                PriorityList2.KIDS_HOPS_CODE = data.p2_hosp_code;
                PriorityList2.KIDS_HOPS_NAME = data.p2_hosp_Name;
                PriorityList2.KIDS_DOCTOR_CODE = data.p2_childDoc;
                PriorityList2.KIDS_DOCTOR_NAME = data.p2_childDocName;
                PriorityList2.LAST_UPDATED = new Date();
                PriorityList2.LAST_UPDATED_BY = ModifyUser;
                PriorityList2.VERSION = newVersion;

                await this.PriorityListRepository.save(PriorityList2);

                results.push({
                  target: 'editReserveData',
                  success: true,
                  message: `成功更新 PriorityList_2 優先序資料`,
                });

                // 更新 CaseAcceptList2
                const CaseAcceptList2 = await this.caseAcceptListRepository.findOneBy({
                  APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
                  PRIORITY_LIST_ID: PriorityList2.PRIORITY_LIST_ID,
                });

                if (!CaseAcceptList2) {
                  results.push({
                    target: 'editReserveData',
                    success: false,
                    message: `找不到 CaseAcceptList_2 資料`,
                  });
                } else {
                  const newVersion = (CaseAcceptList2.VERSION ?? 0) + 1;

                  CaseAcceptList2.STATUS = data.p2_application_status;
                  CaseAcceptList2.STATUS_OTHER = data.p2_rejectionReasonDesc;
                  CaseAcceptList2.LAST_UPDATED = new Date();
                  CaseAcceptList2.LAST_UPDATED_BY = ModifyUser;
                  CaseAcceptList2.VERSION = newVersion;

                  await this.caseAcceptListRepository.save(CaseAcceptList2);

                  results.push({
                    target: 'editReserveData',
                    success: true,
                    message: `成功更新 CaseAcceptList_2 優先序資料`,
                  });
                }
              }
            }

            // PriorityList_3 資料更新
            if (data.p3_childDoc) {
              const PriorityList3 = await this.PriorityListRepository.findOneBy({
                APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
                SEQ: 3,
              });

              if (!PriorityList3) {
                results.push({
                  target: 'editReserveData',
                  success: false,
                  message: `找不到 PriorityList_3 資料`,
                });
              } else {
                // 更新 PriorityList3
                const newVersion = (PriorityList3.VERSION ?? 0) + 1;

                PriorityList3.KIDS_HOPS_CODE = data.p3_hosp_code;
                PriorityList3.KIDS_HOPS_NAME = data.p3_hosp_Name;
                PriorityList3.KIDS_DOCTOR_CODE = data.p3_childDoc;
                PriorityList3.KIDS_DOCTOR_NAME = data.p3_childDocName;
                PriorityList3.LAST_UPDATED = new Date();
                PriorityList3.LAST_UPDATED_BY = ModifyUser;
                PriorityList3.VERSION = newVersion;

                await this.PriorityListRepository.save(PriorityList3);

                results.push({
                  target: 'editReserveData',
                  success: true,
                  message: `成功更新 PriorityList_3 優先序資料`,
                });

                const CaseAcceptList3 = await this.caseAcceptListRepository.findOneBy({
                  APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
                  PRIORITY_LIST_ID: PriorityList3.PRIORITY_LIST_ID,
                });

                // 更新 CaseAcceptList3
                if (!CaseAcceptList3) {
                  results.push({
                    target: 'editReserveData',
                    success: false,
                    message: `找不到 CaseAcceptList_3 資料`,
                  });
                } else {
                  const newVersion = (CaseAcceptList3.VERSION ?? 0) + 1;

                  CaseAcceptList3.STATUS = data.p3_application_status;
                  CaseAcceptList3.STATUS_OTHER = data.p3_rejectionReasonDesc;
                  CaseAcceptList3.LAST_UPDATED = new Date();
                  CaseAcceptList3.LAST_UPDATED_BY = ModifyUser;
                  CaseAcceptList3.VERSION = newVersion;

                  await this.caseAcceptListRepository.save(CaseAcceptList3);

                  results.push({
                    target: 'editReserveData',
                    success: true,
                    message: `成功更新 CaseAcceptList_3 優先序資料`,
                  });
                }
              }
            }
          } catch (error) {
            results.push({
              target: 'editReserveData',
              success: false,
              message: `更新優先序資料失敗：${error.message}`,
            });
          }
        }

        // 變更衛生局代媒合資料
        if (data.editMatchData) {
          try {
            // PriorityList_14 資料更新
            if (data.appli_childDoc) {
              const PriorityList4 = await this.PriorityListRepository.findOneBy({
                APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
                SEQ: 4,
              });

              if (!PriorityList4) {
                results.push({
                  target: 'editMatchData',
                  success: false,
                  message: `找不到 PriorityList_4 資料`,
                });
              } else {
                const newVersion4 = (PriorityList4.VERSION ?? 0) + 1;

                PriorityList4.KIDS_HOPS_CODE = data.appli_hosp_code;
                PriorityList4.KIDS_HOPS_NAME = data.appli_hosp_Name;
                PriorityList4.KIDS_DOCTOR_CODE = data.appli_childDoc;
                PriorityList4.KIDS_DOCTOR_NAME = data.appli_childDocName;
                PriorityList4.LAST_UPDATED = new Date();
                PriorityList4.LAST_UPDATED_BY = ModifyUser;
                PriorityList4.VERSION = newVersion4;

                await this.PriorityListRepository.save(PriorityList4);

                results.push({
                  target: 'editMatchData',
                  success: true,
                  message: `成功更新 PriorityList_4 優先序資料`,
                });


                const CaseAcceptList4 = await this.caseAcceptListRepository.findOneBy({
                  APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
                  PRIORITY_LIST_ID: PriorityList4.PRIORITY_LIST_ID,
                });

                // 更新 CaseAcceptList4
                if (!CaseAcceptList4) {
                  results.push({
                    target: 'editMatchData',
                    success: false,
                    message: `找不到 CaseAcceptList_4 資料`,
                  });
                } else {
                  const newVersion = (CaseAcceptList4.VERSION ?? 0) + 1;

                  CaseAcceptList4.STATUS = data.application_status;
                  CaseAcceptList4.STATUS_OTHER = data.rejectionReasonDesc ?? null;
                  CaseAcceptList4.LAST_UPDATED = new Date();
                  CaseAcceptList4.LAST_UPDATED_BY = ModifyUser;
                  CaseAcceptList4.VERSION = newVersion;

                  await this.caseAcceptListRepository.save(CaseAcceptList4);
                }
              }
            }
          } catch (error) {
            results.push({
              target: 'editMatchData',
              success: false,
              message: `更新優先序資料失敗：${error.message}`,
            });
          }
        }
      }
    }

    const overallSuccess = results.every(r => r.success);

    return {
      success: overallSuccess,
      results
    };
  }

  // 更新案件狀態
  async updateApplyJoinContactStatus(
    data: any,
  ): Promise<{ success: boolean; message: string }> {
    // 用 Sno 直接查詢
    const applyJoinContact = await this.applyJoinContactRepository.findOneBy({
      Sno: data.Sno,
    });

    if (!applyJoinContact) {
      return {
        success: false,
        message: `找不到 Sno 為 ${data.Sno} 的案件。`,
      };
    }

    const result = await this.applyJoinContactRepository.update(
      { Sno: data.Sno },
      {
        IsActive: data.IsActive,
        ModifyUser: String(data.ModifyUser),
        ModifyDT: new Date(),
      }
    );

    if (result.affected && result.affected > 0) {
      return {
        success: true,
        message: '更新成功',
      };
    } else {
      return {
        success: false,
        message: '更新失敗，未修改任何資料',
      };
    }
  }

  //更新狀態為(已收案)
  async AcceptStatusChange(Sno: number, CaseAcceptListId: number) {
    try {
      // 準備要更新的資料
      const CaseAcceptListData: any = {
        // 假設你有取得目前的 CaseVersion（需要補上取得邏輯）
        LAST_UPDATED: new Date(),
        LAST_UPDATED_BY: 1,
        STATUS: '2'
      };

      // 更新 CaseAcceptList 表
      this.caseAcceptListRepository.update(
        {
          CASE_ACCEPT_LIST_ID: CaseAcceptListId,
        },
        {
          ...CaseAcceptListData,
        },
      ).catch(error => {
        console.error(`CaseAcceptList 狀態更新失敗:`, error);
      });


      const ApplyJoinContactData: any = {
        ModifyDT: new Date(),
        ContactStatus: '2',
      };

      // 更新 ApplyJoinContact 表

      this.applyJoinContactRepository.update(
        {
          Sno: Sno,
        },
        {
          ...ApplyJoinContactData,
        },
      ).catch(error => {
        console.error(`ApplyJoinContact 狀態更新失敗:`, error);
      });


    } catch (error) {
      console.error('StatusChange 發生錯誤:', error);
      throw error;
    }
  }


  // 修改家長申請資料
  async updateApplyJoinContactData(
    data: any,
  ): Promise<void> {

    // 找出 ApplyJoinContact 對應的 Sno
    const applyJoinContact = await this.applyJoinContactRepository.findOneBy({
      ContacCaseNO: data.ContacCaseNO,
    });

    if (!applyJoinContact) {
      throw new Error(`找不到案 ${data.ContacCaseNO} .`);
    }

    const existingPriorityList = await this.PriorityListRepository.findOneBy({
      APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
      KIDS_HOPS_CODE: data.hosp_code,
      KIDS_DOCTOR_CODE: data.childDoc,
      ...(data.appli_childDoc ? { SEQ: 4 } : {}),
    });

    if (!existingPriorityList) {
      throw new Error(`找不到案 ${data.ContacCaseNO} .`);
    }

    // 計算 caseAcceptList 的 VERSION
    const existingCaseAcceptList = await this.caseAcceptListRepository.findOneBy({
      PRIORITY_LIST_ID: existingPriorityList.PRIORITY_LIST_ID,
    });

    const newVersion = existingCaseAcceptList ? existingCaseAcceptList.VERSION + 1 : 1;

    const account = await this.accountRepository.findOneBy({
      USERNAME: data.useraccount,
    });

    if (!account) {
      throw new Error(`Account with USERNAME ${data.childDoc} not found.`);
    }

    const createdBy = account.ACCOUNT_ID;

    const CaseAcceptListData: any = {
      VERSION: newVersion,
      //CREATED_BY: createdBy,
      //DATE_CREATED: new Date(),
      LAST_UPDATED_BY: createdBy,
      LAST_UPDATED: new Date(),
      APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
      PRIORITY_LIST_ID: existingPriorityList.PRIORITY_LIST_ID,
      STATUS: data.application_status, // CASE_ACCEPT_LIST_STATUS
      STATUS_OTHER: data.newRejectionReasonDesc || null
    }

    // 儲存資料至 CaseAcceptList 表
    await this.caseAcceptListRepository.update(
      {
        PRIORITY_LIST_ID: existingCaseAcceptList.PRIORITY_LIST_ID,
        APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
      },
      {
        ...CaseAcceptListData,
      },
    );

    if (data.application_status === '3') { // 同意收案
      const ApplyJoinContactData: any = {
        ModifyDT: new Date(),
      }
      // 儲存資料至 ApplyJoinContact 表
      await this.applyJoinContactRepository.update(
        {
          Sno: existingCaseAcceptList.APPLY_JOIN_CONTACT_ID,
        },
        {
          ...ApplyJoinContactData,
        }
      );

      if (existingPriorityList.SEQ === 4) {
        const PriorityListData: any = {
          LAST_UPDATED: new Date(),
          KIDS_HOPS_CODE: data.appli_hosp_code,
          KIDS_HOPS_NAME: data.appli_hosp_name,
          KIDS_DOCTOR_CODE: data.appli_childDoc,
          KIDS_DOCTOR_NAME: data.appli_doc_name,
        }
        // 儲存資料至 PriorityList 表
        await this.PriorityListRepository.update(
          {
            PRIORITY_LIST_ID: existingPriorityList.PRIORITY_LIST_ID,
          },
          {
            ...PriorityListData,
          }
        );
      }
    } else if (data.application_status === '4') { // 不同意收案，換下一家意願診所
      // 找出下一家
      const SEQNumber = existingPriorityList?.SEQ + 1;
      if (SEQNumber) {

        const existingPriorityList = await this.PriorityListRepository.findOneBy({
          APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
          SEQ: SEQNumber,
        });

        if (existingPriorityList) {
          await this.caseAcceptListRepository.update(
            {
              PRIORITY_LIST_ID: existingPriorityList.PRIORITY_LIST_ID,
              APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
            },
            {
              STATUS: '1' //CASE_ACCEPT_LIST_STATUS
            },
          );
        } else {
          // 沒有下一家 > 新增一筆資料待衛生局媒合          
          // 儲存 PriorityList
          const priorityListData: Partial<PriorityList> = {
            VERSION: 1,
            CREATED_BY: 1,  //由民眾端寫入都帶入1使用者
            DATE_CREATED: new Date(),
            LAST_UPDATED_BY: 1,  //由民眾端寫入都帶入1使用者
            LAST_UPDATED: new Date(),
            APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
            KIDS_HOPS_CODE: data.appli_hosp_code,
            KIDS_HOPS_NAME: data.appli_hosp_name,
            KIDS_DOCTOR_CODE: data.appli_childDoc,
            KIDS_DOCTOR_NAME: data.appli_doc_name,
            SEQ: 4, // Plan 的順序 (1, 2, 3) 4:衛生局媒合
          };

          const savedPriorityList = await this.PriorityListRepository.save(priorityListData);

          // 儲存 CASE_ACCEPT_LIST
          const caseAcceptListData: Partial<CaseAcceptList> = {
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

          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const savedcaseAcceptListData = await this.caseAcceptListRepository.save(caseAcceptListData);
        }
      }
    }
  }

  // 找下一順位的醫療院所
  async findNextHosp(data: any): Promise<any> {
    try {
      // 找出 ApplyJoinContact 對應的 Sno
      const applyJoinContact = await this.applyJoinContactRepository.findOneBy({
        ContacCaseNO: data.ContacCaseNO,
      });

      if (!applyJoinContact) {
        throw new Error(`找不到案 ${data.ContacCaseNO} .`);
      }

      const existingPriorityList = await this.PriorityListRepository.findOneBy({
        APPLY_JOIN_CONTACT_ID: applyJoinContact.Sno,
        KIDS_HOPS_CODE: data.hosp_code,
        KIDS_DOCTOR_CODE: data.childDoc
      });

      if (!existingPriorityList) {
        throw new Error(`找不到案 ${data.ContacCaseNO} .`);
      }

      // 從 PriorityList 找出下一順位媒合的醫院
      let nextSEQ: number | null = null;

      if (existingPriorityList.SEQ !== 3) {
        nextSEQ = existingPriorityList.SEQ + 1;
      }

      if (!nextSEQ) {
        throw new Error(`找不到下一順位的醫療院所`);
      }

      const existingPriorityListNext = await this.PriorityListRepository.findOneBy({
        APPLY_JOIN_CONTACT_ID: existingPriorityList.APPLY_JOIN_CONTACT_ID,
        SEQ: nextSEQ,
      });

      if (!existingPriorityListNext) {
        throw new Error(`找不到案 ${data.ContacCaseNO} .`);
      }


      // 確認帳號是否存在
      const account = await this.accountRepository.findOneBy({
        USERNAME: existingPriorityListNext.KIDS_DOCTOR_CODE,
      });


      if (!account) {
        throw new Error(`找不到使用者帳號 ${existingPriorityListNext.KIDS_DOCTOR_CODE}`);
      }

      // 成功返回資料
      return {
        status: 'success',
        data: {
          nextPriorityList: existingPriorityList,
          account: account,
        },
      };
    } catch (error) {
      // 捕捉所有錯誤並返回友好的格式
      return {
        status: 'error',
        message: error.message,
      };
    }
  }

  // 加密函數(OldDB)
  public AES_Encrypt(plainText: string, GoldKey: string): string {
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
  public AES_Decrypt(Contant: string, GoldKey: string): string {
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

  // 搜尋解密金鑰(OldDB)
  private async getUserkey(caseNo: string): Promise<string | null> {
    if (!caseNo) {
      return null;
    }

    try {
      const result = await this.applyJoinContactRepository.query(`
        SELECT DISTINCT UK.Userkey
        FROM docforkidsdb.dbo.FormsHead FH
        LEFT JOIN docforkidsdb.dbo.Users U ON FH.MID = U.MID
        LEFT JOIN docforkidsdb.dbo.Userkey UK ON U.ID = UK.UserID
        WHERE U.IsDoctor = '1'
        AND FH.ID = '${caseNo}'
      `);

      if (!result || result.length === 0) {
        return null;
      }

      return result[0].Userkey;
    } catch (error) {
      console.error('getUserkey error:', error);
      return null;
    }
  }
}
