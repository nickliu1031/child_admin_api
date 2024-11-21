import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApplyJoinContact } from './apply-join-contact.entity';

@Injectable()
export class ApplyJoinContactService {
  constructor(
    @InjectRepository(ApplyJoinContact)
    private applyJoinContactRepository: Repository<ApplyJoinContact>,
  ) {}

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

  async findPhonenumber(
    phonenumber: string,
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
      .where('apply.ContactTel = :phonenumber', { phonenumber })
      .getRawMany();
  }

  async search(searchParams: any) {
    const query = this.applyJoinContactRepository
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
      ]);

    // 加入過濾條件
    if (searchParams.LivingAreaCode) {
      query.andWhere('apply.LivingAreaCode = :LivingAreaCode', {
        LivingAreaCode: searchParams.LivingAreaCode,
      });
    }

    if (searchParams.ContactStatus) {
      query.andWhere('apply.ContactStatus = :ContactStatus', {
        ContactStatus: searchParams.ContactStatus,
      });
    }

    if (searchParams.CloseReason) {
      query.andWhere('apply.CloseReason = :CloseReason', {
        CloseReason: searchParams.CloseReason,
      });
    }

    if (searchParams.startDate && searchParams.endDate) {
      query.andWhere('apply.CreateDT BETWEEN :startDate AND :endDate', {
        startDate: searchParams.startDate,
        endDate: searchParams.endDate,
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
