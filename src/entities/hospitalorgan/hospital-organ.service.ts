import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HospitalOrgan } from './hospital-organ.entity';
import { HospitalDoctor } from './HospitalDoctor.entity';
import { CityAreaService } from '../cityarea/cityarea.service';

@Injectable()
export class HospitalOrganService {
  constructor(
    @InjectRepository(HospitalOrgan)
    private hospitalOrganRepository: Repository<HospitalOrgan>,
    @InjectRepository(HospitalDoctor)
    private HospitalDoctorRepository: Repository<HospitalDoctor>,
    private readonly cityAreaService: CityAreaService,
  ) { }

  // 根據 OrganAreaCode 查找 HospitalOrgan
  async findByAreaCode(areaCode: string): Promise<HospitalOrgan[]> {
    return this.hospitalOrganRepository.find({
      where: { OrganAreaCode: areaCode },
    });
  }

  async data_get_host_list(data_import: any): Promise<any[]> {
    const cityCode = data_import.cityCode;
    const areaCode = data_import.areaCode || undefined;
    const roleCode = data_import.roleCode ?? '2';

    return this.hospitalOrganRepository.find({
      where: { OrganCityCode: cityCode, OrganAreaCode: areaCode, OrganRole: roleCode },
    });
  }

  async data_get_host_doc(data_import: { hosp_code: string }): Promise<any[]> {
    const { hosp_code } = data_import;

    const result = await this.HospitalDoctorRepository
      .createQueryBuilder('doctor')
      .leftJoinAndSelect(
        'ACCOUNT',
        'account',
        'account.USERNAME = doctor.account'
      )
      .select([
        'doctor.account as account',
        'doctor.doctorName as doctorName',
        'doctor.HospitalDoctorId as HospitalDoctorId',
        'doctor.oldId as oldId',
        'doctor.OrganCode as OrganCode',
        'account.EMAIL as email',
        'account.STATUS as accountStatus'
      ])
      .where('doctor.OrganCode = :hosp_code', { hosp_code })
      .getRawMany();
    return result;
  }

  async getDoctorByAccount(account: string): Promise<HospitalDoctor> {
    return this.HospitalDoctorRepository.findOneBy({ account: account });
  }

  async search_by(searchParams: any) {
    const query = this.hospitalOrganRepository
      .createQueryBuilder('organ')
      .leftJoinAndSelect(
        'CODE_DTL',
        'code',
        'organ.OrganRole = code.CODE_NO AND code.CODE_ID = :codeId',
        { codeId: 'ORGANIZATION_TYPE' },
      )
      .leftJoin(
        'ACCOUNT',
        'account',
        'organ.ModifyUser = account.USERNAME'
      )
      .leftJoin(
        'ACCOUNT',
        'account2',
        'organ.CreateUser = account2.USERNAME'
      )
      // .leftJoin(
      //   'ACCOUNT',
      //   'account3',
      //   "organ.OrganSno = account3.UNIT_ID AND account3.ROLE_TYPE NOT IN ('4', '6', '7')" //排除醫師與個管員
      // )
      .select([
        'organ.OrganSno AS OrganSno',
        'organ.OrganCode AS OrganCode',
        'organ.OrganName AS OrganName',
        'organ.OrganShortName AS OrganShortName',
        'organ.OrganTel AS OrganTel',
        'organ.OrganContactEmail AS OrganContactEmail', //單位信箱
        'organ.OrganCityCode AS OrganCityCode',
        'organ.OrganAreaCode AS OrganAreaCode',
        'organ.OrganAddress AS OrganAddress',
        'organ.HospType AS HospType',
        'organ.OwnershipCode AS OwnershipCode',
        'code.CODE_DTL_DESC AS OrganType',
        'organ.ContactName AS ContactName',
        'organ.ContactEmail AS ContactEmail', //聯絡人信箱
        'organ.ContactJobTitle AS ContactJobTitle',
        'organ.OrganContactTel AS OrganContactTel',
        'organ.OrganStatus AS OrganStatus',
        'organ.OrganLevel AS OrganLevel',
        'organ.OrganRole AS OrganRole',
        'organ.OwnerPName AS OwnerPName',
        'organ.OwnerPJobTitle AS OwnerPJobTitle',
        'organ.PreProcess AS PreProcess',
        'organ.PreCancel AS PreCancel',
        'organ.QualStartDate AS QualStartDate',
        'organ.QualEndDate AS QualEndDate',
        'organ.WebsiteLink AS WebsiteLink',
        'organ.ModifyUser AS ModifyUser',
        'organ.ModifyDT AS ModifyDT',
        'organ.CreateUser AS CreateUser',
        'organ.CreateDT AS CreateDT',
        'organ.UserName AS UserName',
        'account.C_NAME AS ModifyUserName',
        'account2.C_NAME AS CreateUserName',
        // 'account3.USERNAME AS UserName',

      ])
      .orderBy('organ.OrganRole', 'ASC');

    // 單位種類
    if (searchParams.OrganType && searchParams.OrganType.length > 0) {
      query.andWhere('organ.OrganRole IN (:...OrganType)', {
        OrganType: searchParams.OrganType,
      });
    }

    // 單位名稱(模糊搜尋)
    if (searchParams.OrganName) {
      query.andWhere('organ.OrganName LIKE :OrganName', {
        OrganName: `%${searchParams.OrganName.trim()}%`,
      });
    }

    // 單位代碼
    if (searchParams.OrganCode) {
      query.andWhere('organ.OrganCode = :OrganCode', {
        OrganCode: searchParams.OrganCode.trim(),
      });
    }

    // 縣市
    if (searchParams.city_area_a) {
      query.andWhere('organ.OrganCityCode = :OrganCityCode', {
        OrganCityCode: searchParams.city_area_a.trim(),
      });
    }

    // 區域
    if (searchParams.city_area_b) {
      query.andWhere('organ.OrganAreaCode = :OrganAreaCode', {
        OrganAreaCode: searchParams.city_area_b.trim(),
      });
    }

    // 聯絡人
    if (searchParams.ContactName) {
      query.andWhere('organ.ContactName = :ContactName', {
        ContactName: searchParams.ContactName.trim(),
      });
    }

    // 單位電子信箱
    if (searchParams.OrganContactEmail) {
      query.andWhere('organ.OrganContactEmail = :OrganContactEmail', {
        OrganContactEmail: searchParams.OrganContactEmail.trim(),
      });
    }

    // OrganSno
    if (searchParams.OrganSno) {
      query.andWhere('organ.OrganSno = :OrganSno', {
        OrganSno: searchParams.OrganSno,
      });
    }

    query.orderBy('organ.OrganRole', 'ASC');

    const result = await query.getRawMany();
    return result;
  }

  async get_organcode_by_organname(searchParams: any) {
    const query = this.hospitalOrganRepository
      .createQueryBuilder('organ')
      .select([
        'organ.OrganName AS OrganName',
        'organ.OrganCode AS OrganCode',
        'organ.OrganSno AS OrganSno',
        'organ.OrganRole AS OrganRole'
      ]);

    // 單位名稱
    if (searchParams.OrganName) {
      query.andWhere('organ.OrganName = :OrganName', {
        OrganName: searchParams.OrganName,
      });
    }

    const result = await query.getRawMany();
    return result;
  }

  async get_organname_by_organcode(searchParams: any) {
    const query = this.hospitalOrganRepository
      .createQueryBuilder('organ')
      .select([
        'organ.OrganName AS OrganName',
        'organ.OrganCode AS OrganCode',
        'organ.OrganSno AS OrganSno',
        'organ.OrganRole AS OrganRole'
      ]);

    // 單位代碼
    if (searchParams.OrganCode) {
      query.andWhere('organ.OrganCode = :OrganCode', {
        OrganCode: searchParams.OrganCode,
      });
    }

    const result = await query.getRawMany();
    return result;
  }

  // 新增醫療機構資料
  async saveHospitalOrganData(
    data: any,
  ): Promise<{ OrganCode: string }> {

    // 格式化日期：確保儲存日期為 `YYYY-MM-DD` 格式
    const QualStartDate = data.QualStartDate
      ? this.formatDateToYyyyMmDd(new Date(data.QualStartDate))
      : '';

    const QualEndDate = data.QualEndDate
      ? this.formatDateToYyyyMmDd(new Date(data.QualEndDate))
      : '';

    // 使用 CityAreaService 取得郵遞區號
    const ZipCode = await this.cityAreaService.getZipCodeByCityAndArea(
      data.OrganAreaCode
    );

    // 確保傳入資料的完整性
    const completeData: any = {
      ...data,
      OrganCode2: data.OrganCode,
      ZipCode,
      ...(data.OwnerPName && { OwnerPName: data.OwnerPName }),
      ...(data.PreCancel && { PreCancel: data.PreCancel }),
      ...(data.PreProcess && { PreProcess: data.PreProcess }),
      ...(data.WebsiteLink && { WebsiteLink: data.WebsiteLink }),
      ...(QualStartDate && { QualStartDate }),
      ...(QualEndDate && { QualEndDate }),
    };

    let existingRecord: any = null;
    if (completeData.OrganSno) {
      existingRecord = await this.hospitalOrganRepository.findOne({
        where: { OrganSno: completeData.OrganSno },
      });
    }


    // 資料[變更]
    if (existingRecord) {
      completeData.ModifyDT = new Date();
      if (!existingRecord.CreateUser) {
        completeData.CreateUser = data.ModifyUser;
        completeData.CreateDT = new Date();
      }

      // 移除 OrganSno 欄位
      const { OrganSno, ...updateData } = completeData;

      await this.hospitalOrganRepository.update(OrganSno, updateData);
    } else {
      completeData.CreateDT = new Date();
      completeData.ModifyDT = new Date();
      completeData.CreateUser = data.ModifyUser;
      await this.hospitalOrganRepository.save(completeData);
    }

    return { OrganCode: data.OrganCode };
  }

  // 變更單位狀態
  async changeHospitalOrganStatus(
    data: { OrganCode: string; OrganName: string; OrganStatus: string; ModifyUser: string }
  ): Promise<{ OrganCode: string }> {

    // 確保傳入資料的完整性，這裡只更新 OrganStatus、ModifyUser 和 ModifyDT
    const completeData: any = {
      OrganStatus: data.OrganStatus,
      ModifyUser: data.ModifyUser,
      ModifyDT: new Date(),
    };

    const existingRecord = await this.hospitalOrganRepository.findOne({
      where: {
        OrganCode: data.OrganCode,
        OrganName: data.OrganName
      },
    });

    // 資料[變更]
    if (existingRecord) {
      if (!existingRecord.CreateUser) {
        completeData.CreateUser = data.ModifyUser;
        completeData.CreateDT = new Date();
      }
      await this.hospitalOrganRepository.update(existingRecord.OrganSno, completeData);
    } else {
      // 資料不存在，丟出具體錯誤
      throw new Error(`找不到 OrganCode 為 ${data.OrganCode} 的記錄`);
    }

    return { OrganCode: data.OrganCode };
  }

  private formatDateToYyyyMmDd(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // 月份從 0 開始
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
