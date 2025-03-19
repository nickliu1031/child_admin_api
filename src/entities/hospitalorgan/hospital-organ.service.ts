import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HospitalOrgan } from './hospital-organ.entity';
import { HospitalDoctor } from './HospitalDoctor.entity';

@Injectable()
export class HospitalOrganService {
  constructor(
    @InjectRepository(HospitalOrgan)
    private hospitalOrganRepository: Repository<HospitalOrgan>,

    @InjectRepository(HospitalDoctor)
    private HospitalDoctorRepository: Repository<HospitalDoctor>,
  ) { }

  // 取得所有 HospitalOrgan
  async findAll(): Promise<HospitalOrgan[]> {
    return this.hospitalOrganRepository.find();
  }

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

  async data_get_host_doc(data_import: any): Promise<any[]> {
    const hosp_code = data_import.hosp_code;

    const result = await this.HospitalDoctorRepository
      .createQueryBuilder('hospital')
      .leftJoinAndSelect(
        'ACCOUNT',
        'account',
        'account.USERNAME = hospital.account'
      )
      .select([
        'hospital.account as account',
        'hospital.doctorName as doctorName',
        'hospital.HospitalDoctorId as HospitalDoctorId',
        'hospital.oldId as oldId',
        'hospital.OrganCode as OrganCode',
        'account.EMAIL as email'
      ])
      .where('hospital.OrganCode = :hosp_code', { hosp_code })
      .getRawMany();
    return result;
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
      .select([
        'organ.OrganCode AS OrganCode',
        'organ.OrganName AS OrganName',
        'organ.OrganShortName AS OrganShortName',
        'organ.OrganTel AS OrganTel',
        'organ.OrganContactEmail AS OrganContactEmail', //聯絡人信箱
        'organ.OrganCityCode AS OrganCityCode',
        'organ.OrganAreaCode AS OrganAreaCode',
        'organ.OrganAddress AS OrganAddress',
        'code.CODE_DTL_DESC AS OrganType',        
        'organ.ContactName AS ContactName',
        'organ.ContactJobTitle AS ContactJobTitle',
        'organ.OrganContactTel AS OrganContactTel',
        'organ.IsMedicalInstitutionMail AS IsMedicalInstitutionMail', //單位信箱
        'organ.OrganStatus AS OrganStatus',
        'organ.OrganLevel AS OrganLevel',
        'organ.OrganRole AS OrganRole',
        'organ.OwnerPName AS OwnerPName',
        'organ.OwnerPJobTitle AS OwnerPJobTitle',
        'organ.PreProcess AS PreProcess',
        'organ.PreCancel AS PreCancel',
        'organ.QualStartDate AS QualStartDate',
        'organ.QualEndDate AS QualEndDate',
        // 'organ.WebsiteLink AS WebsiteLink', //後續再加欄位
        'organ.ModifyUser AS ModifyUser',
        'organ.ModifyDT AS ModifyDT',
        'organ.ModifyUser AS CreateUser', //後續再加欄位
        'organ.CreateDT AS CreateDT',
        'account.C_NAME AS ModifyUserName',
        'account.C_NAME AS CreateUserName',
      ]);

    // 單位種類
    if (searchParams.OrganType && searchParams.OrganType.length > 0) {
      query.andWhere('organ.OrganRole IN (:...OrganType)', {
        OrganType: searchParams.OrganType,
      });
    }

    // 單位名稱
    if (searchParams.OrganName) {
      query.andWhere('organ.OrganName = :OrganName', {
        OrganName: searchParams.OrganName.trim(),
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
    if (searchParams.OrganEmail) {
      query.andWhere('organ.IsMedicalInstitutionMail = :OrganEmail', {
        OrganEmail: searchParams.OrganEmail.trim(),
      });
    }


    const result = await query.getRawMany();
    return result;
  }
}
