import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApplyJoinContact } from './apply-join-contact.entity';

@Injectable()
export class ApplyJoinContactService {
  constructor(
    @InjectRepository(ApplyJoinContact)
    private applyJoinContactRepository: Repository<ApplyJoinContact>,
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

  // 依據caseNumber及caseverificationCode查詢單筆記錄
  //   async findOne(caseNumber: string = '', caseverificationCode: string = ''): Promise<ApplyJoinContact> {
  //     return this.applyJoinContactRepository.findOneBy({
  //       ContacCaseNO: caseNumber,
  //       CaseVerifyCode: caseverificationCode,
  //     });
  //   }

  // 查詢 ApplyJoinContact 並 JOIN CODE_DTL 取得 ContactStatus 的描述
  async findOne(
    caseNumber: string,
    caseVerificationCode: string,
  ): Promise<any> {
    return this.applyJoinContactRepository
      .createQueryBuilder('apply')
      .leftJoinAndSelect(
        'CODE_DTL',
        'code',
        'apply.ContactStatus = code.CODE_NO AND code.CODE_ID = :codeId',
        {
          codeId: 'CONTACT_STATUS',
        },
      )
      .select([
        // 明確指定欄位別名，避免自動添加 apply_ 前綴
        'apply.Sno AS Sno',
        'apply.ContactName AS ContactName',
        'apply.ContactTel AS ContactTel',
        'apply.ContacteMail AS ContacteMail',
        'apply.ContacCaseNO AS ContacCaseNO',
        'apply.CaseVerifyCode AS CaseVerifyCode',
        'apply.KidsBD AS KidsBD',
        'apply.LivingCityCode AS LivingCityCode',
        'apply.LivingAreaCode AS LivingAreaCode',
        'apply.KidsHopsCode AS KidsHopsCode',
        'apply.KidsHopsName AS KidsHopsName',
        'apply.CreateDT AS CreateDT',
        'apply.ContactStatus AS ContactStatus',
        'apply.ContactNote AS ContactNote',
        'apply.CloseReason AS CloseReason',
        'apply.TransferHospsCode AS TransferHospsCode',
        'apply.TransferHospsName AS TransferHospsName',
        'apply.TransferHospsDT AS TransferHospsDT',
        'apply.ProcessUnit AS ProcessUnit',
        'apply.KidsPID AS KidsPID',
        'apply.ModifyDT AS ModifyDT',
        'apply.ModifyUser AS ModifyUser',
        'apply.parity AS Parity',
        'apply.Relation AS Relation',
        'apply.RelationOther AS RelationOther',
        'apply.ChildName AS ChildName',
        'apply.ChildIdno AS ChildIdno',
        'apply.ChildSex AS ChildSex',
        'apply.LivingAdressZip AS LivingAdressZip',
        'apply.LivingAdress AS LivingAdress',
        'apply.Nationality AS Nationality',
        'apply.NationalityOther AS NationalityOther',
        'apply.OldCaseId AS OldCaseId',
        'apply.MomIdno AS MomIdno',
        // 取得 CODE_DTL 的描述，並指定別名
        'code.CODE_DTL_DESC AS ContactStatusDesc',
      ])
      .where('apply.ContacCaseNO = :caseNumber', { caseNumber })
      .andWhere('apply.CaseVerifyCode = :caseVerificationCode', {
        caseVerificationCode,
      })
      .getRawOne();
  }

  async findPhonenumber(phonenumber: string): Promise<any> {
    return this.applyJoinContactRepository
      .createQueryBuilder('apply')
      .leftJoinAndSelect(
        'CODE_DTL',
        'code',
        'apply.ContactStatus = code.CODE_NO AND code.CODE_ID = :codeId',
        {
          codeId: 'CONTACT_STATUS',
        },
      )
      .select([
        // 明確指定欄位別名，避免自動添加 apply_ 前綴
        'apply.Sno AS Sno',
        'apply.ContactName AS ContactName',
        'apply.ContactTel AS ContactTel',
        'apply.ContacteMail AS ContacteMail',
        'apply.ContacCaseNO AS ContacCaseNO',
        'apply.CaseVerifyCode AS CaseVerifyCode',
        'apply.KidsBD AS KidsBD',
        'apply.LivingCityCode AS LivingCityCode',
        'apply.LivingAreaCode AS LivingAreaCode',
        'apply.KidsHopsCode AS KidsHopsCode',
        'apply.KidsHopsName AS KidsHopsName',
        'apply.CreateDT AS CreateDT',
        'apply.ContactStatus AS ContactStatus',
        'apply.ContactNote AS ContactNote',
        'apply.CloseReason AS CloseReason',
        'apply.TransferHospsCode AS TransferHospsCode',
        'apply.TransferHospsName AS TransferHospsName',
        'apply.TransferHospsDT AS TransferHospsDT',
        'apply.ProcessUnit AS ProcessUnit',
        'apply.KidsPID AS KidsPID',
        'apply.ModifyDT AS ModifyDT',
        'apply.ModifyUser AS ModifyUser',
        'apply.parity AS Parity',
        'apply.Relation AS Relation',
        'apply.RelationOther AS RelationOther',
        'apply.ChildName AS ChildName',
        'apply.ChildIdno AS ChildIdno',
        'apply.ChildSex AS ChildSex',
        'apply.LivingAdressZip AS LivingAdressZip',
        'apply.LivingAdress AS LivingAdress',
        'apply.Nationality AS Nationality',
        'apply.NationalityOther AS NationalityOther',
        'apply.OldCaseId AS OldCaseId',
        'apply.MomIdno AS MomIdno',
        // 取得 CODE_DTL 的描述，並指定別名
        'code.CODE_DTL_DESC AS ContactStatusDesc',
      ])
      .where('apply.ContactTel = :phonenumber', { phonenumber })
      .getRawMany();
  }

  async search(searchParams: any) {
    const query = this.applyJoinContactRepository
      .createQueryBuilder('apply')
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
        'apply.caseType = code1.CODE_NO AND code1.CODE_ID = :codeId2',
        {
          codeId2: 'CASE_ACCEPT_LIST_STATUS',
        },
      )
      .leftJoinAndSelect(
        'hospitalorgan',
        'hosp',
        'apply.KidsHopsCode = hosp.OrganCode'
      )
      .select([
        // 明確指定欄位別名，避免自動添加 apply_ 前綴
        'apply.Sno AS Sno',
        'apply.ContactName AS ContactName',
        'apply.ContactTel AS ContactTel',
        'apply.ContacteMail AS ContacteMail',
        'apply.ContacCaseNO AS ContacCaseNO',
        'apply.CaseVerifyCode AS CaseVerifyCode',
        'apply.KidsBD AS KidsBD',
        'apply.LivingCityCode AS LivingCityCode',
        'apply.LivingAreaCode AS LivingAreaCode',
        'apply.KidsHopsCode AS KidsHopsCode',
        'apply.KidsHopsName AS KidsHopsName',
        'apply.CreateDT AS CreateDT',
        'apply.ContactStatus AS ContactStatus',
        'apply.ContactNote AS ContactNote',
        'apply.CloseReason AS CloseReason',
        'apply.TransferHospsCode AS TransferHospsCode',
        'apply.TransferHospsName AS TransferHospsName',
        'apply.TransferHospsDT AS TransferHospsDT',
        'apply.ProcessUnit AS ProcessUnit',
        'apply.KidsPID AS KidsPID',
        'apply.ModifyDT AS ModifyDT',
        'apply.ModifyUser AS ModifyUser',
        'apply.parity AS Parity',
        'apply.Relation AS Relation',
        'apply.RelationOther AS RelationOther',
        'apply.ChildName AS ChildName',
        'apply.ChildIdno AS ChildIdno',
        'apply.ChildSex AS ChildSex',
        'apply.LivingAdressZip AS LivingAdressZip',
        'apply.LivingAdress AS LivingAdress',
        'apply.Nationality AS Nationality',
        'apply.NationalityOther AS NationalityOther',
        'apply.OldCaseId AS OldCaseId',
        'apply.MomIdno AS MomIdno',
        // 取得 CODE_DTL 的描述，並指定別名
        'code.CODE_DTL_DESC AS ContactStatusDesc',
        // 取得 CODE_DTL 的描述，並指定別名
        'code1.CODE_DTL_DESC AS STATUS_DESC',
        // 取得 hospitalorgan 的代碼
        'hosp.OrganCode AS OrganCode',
        'apply.case_type_desc AS STATUS_OTHER',
      ]);

    if (searchParams.city_area_a) {
      query.andWhere('apply.LivingCityCode = :LivingCityCode', {
        LivingCityCode: searchParams.city_area_a,
      });
    }
    if (searchParams.city_area_b) {
      query.andWhere('apply.LivingAreaCode = :LivingAreaCode', {
        LivingAreaCode: searchParams.city_area_a,
      });
    }

    if (searchParams.match_hosp_code) {
      query.andWhere('hosp.OrganCode = :OrganCode', {
        OrganCode: searchParams.match_hosp_code,
      });
    }

    if (searchParams.child_born_sdate && searchParams.child_born_edate) {
      query.andWhere('apply.KidsBD BETWEEN :child_born_sdate AND :child_born_edate', {
        child_born_sdate: searchParams.child_born_sdate,
        child_born_edate: searchParams.child_born_edate,
      });
    }

    if (searchParams.application_sdate && searchParams.application_edate) {
      query.andWhere('apply.CreateDT BETWEEN :application_sdate AND :application_edate', {
        application_sdate: searchParams.application_sdate,
        application_edate: searchParams.application_edate,
      });
    }

    if (searchParams.parents_idno) {
      query.andWhere('apply.ContactIdno = :ContactIdno', {
        ContactIdno: searchParams.parents_idno,
      });
    }

    if (searchParams.caseno) {
      query.andWhere('apply.ContacCaseNO = :ContacCaseNO', {
        ContacCaseNO: searchParams.caseno,
      });
    }

    if (searchParams.parity) {
      query.andWhere('apply.parity = :parity', {
        parity: searchParams.parity,
      });
    }

    if (searchParams.parity_num) {
      query.andWhere('apply.parity_num = :parity_num', {
        parity_num: searchParams.parity_num,
      });
    }

    if (searchParams.reserve_status.length > 0) {
      query.andWhere('apply.ContactStatus IN (:...reserve_status)', {
        reserve_status: searchParams.reserve_status,
      });
    }

    if (searchParams.ccase_status.length > 0) {
      query.andWhere('apply.caseType IN (:...ccase_status)', {
        ccase_status: searchParams.ccase_status,
      });
    }

    // 使用指定的別名進行排序
    query.orderBy('ContacCaseNO', 'DESC');

    return query.getRawMany(); // 使用 getRawMany() 回傳手動指定的欄位
  }

  // 插入或更新 ApplyJoinContact 資料
  //   async saveApplyJoinContact(data: Partial<ApplyJoinContact>): Promise<void> {
  //     const existingRecord = await this.applyJoinContactRepository.findOneBy({
  //       ContacCaseNO: data.ContacCaseNO,
  //     });

  //     if (existingRecord) {
  //       // 更新資料
  //       await this.applyJoinContactRepository.update(existingRecord.Sno, data);
  //     } else {
  //       // 插入新資料
  //       await this.applyJoinContactRepository.insert(data);
  //     }
  //   }

  // 儲存驗證碼和案件編號至資料庫
  // await this.applyJoinContactRepository.save({
  //     ContacteMail: email,
  //     CaseVerifyCode: verificationCode,
  //     ContacCaseNO: caseNumber,
  //     CreateDT: new Date(),
  // });
}
