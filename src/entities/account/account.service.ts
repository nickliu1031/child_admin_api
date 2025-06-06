import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Account } from './account.entity';
import { HospitalDoctor } from '../hospitalorgan/HospitalDoctor.entity';
import { HospitalOrgan } from '../hospitalorgan/hospital-organ.entity';
import { HospitalCaseManager } from '../CaseManagerBinding/HospitalCaseManager.entity';
import { AccountLoginLog } from '../accountLoginLog/accountLoginLog.entity';
import * as bcrypt from 'bcrypt';
import { VerificationCodeLog } from '../verificationcodelog/verification-code-log.entity';
import { MailerService } from '@nestjs-modules/mailer';
import * as crypto from 'crypto'; // 用於生成隨機案件驗證碼

@Injectable()
export class AccountService {
  constructor(
    @InjectRepository(Account)
    private accountRepository: Repository<Account>,
    @InjectRepository(VerificationCodeLog)
    private verificaioncodelogRepository: Repository<VerificationCodeLog>,
    private readonly mailerService: MailerService, // 使用 NestJS 的 MailerService 發送郵件
    @InjectRepository(HospitalOrgan)
    private readonly hospitalOrganRepository: Repository<HospitalOrgan>,
    @InjectRepository(HospitalDoctor)
    private readonly hospitalDoctorRepository: Repository<HospitalDoctor>,
    @InjectRepository(HospitalCaseManager)
    private readonly hospitalCaseManagerRepository: Repository<HospitalCaseManager>,
    @InjectRepository(AccountLoginLog)
    private loginLogRepository: Repository<AccountLoginLog>
  ) { }

  async findAll(): Promise<Account[]> {
    return this.accountRepository.find();
  }

  async findOne(accountId: number): Promise<Account> {
    return this.accountRepository.findOneBy({ ACCOUNT_ID: accountId });
  }

  async findFirst(username: string): Promise<Account> {
    return this.accountRepository.findOneBy({ USERNAME: username });
  }

  // 新增帳號
  async addAccount(searchParams: any): Promise<any> {
    try {
      const username = searchParams.USERNAME;

      // 建立Account實體
      const accountData = new Account();
      accountData.CREATED_BY = searchParams.CREATED_BY;
      accountData.DATE_CREATED = new Date();
      accountData.LAST_UPDATED_BY = searchParams.LAST_UPDATED_BY;
      accountData.LAST_UPDATED = new Date();
      accountData.UNIT_ID = searchParams.UNIT_ID;
      accountData.USERNAME = searchParams.USERNAME;
      accountData.C_NAME = searchParams.C_NAME;
      accountData.EMAIL = searchParams.EMAIL;
      accountData.CELLPHONE = searchParams.CELLPHONE;
      accountData.STATUS = searchParams.STATUS;
      accountData.ROLE_TYPE = searchParams.ROLE_TYPE;
      accountData.FailedLoginAttempts = searchParams.FailedLoginAttempts;
      accountData.IS_FIRST = true;

      await this.accountRepository.save(accountData);

      let doctorData: HospitalDoctor | null = null;

      // 建立 HospitalDoctor 資料
      if (searchParams.ROLE_TYPE === '6') {
        const hospitalDoctorData = new HospitalDoctor();
        hospitalDoctorData.organCode = searchParams.OrganCode;
        hospitalDoctorData.doctorName = searchParams.C_NAME;
        hospitalDoctorData.account = searchParams.USERNAME;
        hospitalDoctorData.type = '1';
        hospitalDoctorData.Specialty = searchParams.Specialty;
        hospitalDoctorData.OtherSpecialty = searchParams.OtherSpecialty;
        hospitalDoctorData.SubSpecialty = searchParams.SubSpecialty;

        doctorData = await this.hospitalDoctorRepository.save(hospitalDoctorData);
      }

      let caseData: HospitalCaseManager | null = null;

      // 建立 HospitalCaseManager 資料
      if (searchParams.ROLE_TYPE === '7') {
        const hospitalCaseManagerData = new HospitalCaseManager();
        hospitalCaseManagerData.OrganCode = searchParams.OrganCode;
        hospitalCaseManagerData.Name = searchParams.C_NAME;
        hospitalCaseManagerData.Account = searchParams.USERNAME;

        // await this.hospitalCaseManagerRepository.save(hospitalCaseManagerData);
        caseData = await this.hospitalCaseManagerRepository.save(hospitalCaseManagerData);
      }

      // 回傳資料
      const result: any = {
        user_name: username
      };

      if (doctorData) {
        result.HospitalDoctorId = doctorData.HospitalDoctorId;
      }

      if (caseData) {
        result.CaseManagerId = caseData.CaseManagerId;
      }

      return result;

    } catch (error) {
      // 捕捉錯誤並回傳失敗原因
      throw new BadRequestException(error.message || '帳號建立失敗');
    }
  }

  // 更新帳號
  async updateAccount(updateParams: any): Promise<any> {
    try {
      
      // 查詢帳號是否存在(必須存在)
      // const accountData = await this.accountRepository.findOne({ where: { USERNAME: username } });
      const accountData = await this.accountRepository.findOne({ where: { ACCOUNT_ID: updateParams.ACCOUNT_ID } });
      if (!accountData) {
        throw new NotFoundException('帳號不存在');
      }

      const newusername = updateParams.USERNAME;
      const oldusername = accountData.USERNAME;

      // 更新 ACCOUNT 欄位資料
      accountData.LAST_UPDATED = new Date();
      if (updateParams.USERNAME !== undefined) accountData.USERNAME = newusername;
      if (updateParams.C_NAME !== undefined) accountData.C_NAME = updateParams.C_NAME;
      if (updateParams.UNIT_ID !== undefined) accountData.UNIT_ID = updateParams.UNIT_ID;
      if (updateParams.EMAIL !== undefined) accountData.EMAIL = updateParams.EMAIL;
      if (updateParams.LAST_UPDATED_BY !== undefined) accountData.LAST_UPDATED_BY = updateParams.LAST_UPDATED_BY;
      if (updateParams.NEW_USERNAME !== undefined) accountData.USERNAME = updateParams.NEW_USERNAME;
      if (updateParams.CELLPHONE !== undefined) accountData.CELLPHONE = updateParams.CELLPHONE;
      if (updateParams.STATUS !== undefined) accountData.STATUS = updateParams.STATUS;
      if (updateParams.ROLE_TYPE !== undefined) accountData.ROLE_TYPE = updateParams.ROLE_TYPE;
      if (updateParams.FailedLoginAttempts !== undefined) accountData.FailedLoginAttempts = updateParams.FailedLoginAttempts;
      if (updateParams.NOTE?.trim()) accountData.NOTE = updateParams.NOTE.trim();

      // 儲存使用者帳號資料
      await this.accountRepository.save(accountData);

      // 儲存醫療院所醫師資料
      if (updateParams.ROLE_TYPE === '6') {
        // 查詢醫師是否存在(如果不存在就建立一筆新的資料)
        let hospitalDoctorData = await this.hospitalDoctorRepository.findOne({ where: { account: oldusername } });
        if (!hospitalDoctorData) {
          hospitalDoctorData = this.hospitalDoctorRepository.create({ account: oldusername });
        }

        // 更新 HospitalDoctor 欄位資料
        if (newusername !== oldusername) hospitalDoctorData.account = newusername;
        if (updateParams.OrganCode !== undefined) hospitalDoctorData.organCode = updateParams.OrganCode;
        if (updateParams.C_NAME !== undefined) hospitalDoctorData.doctorName = updateParams.C_NAME;
        if (updateParams.Specialty !== undefined) hospitalDoctorData.Specialty = updateParams.Specialty;
        if (updateParams.OtherSpecialty !== undefined) hospitalDoctorData.OtherSpecialty = updateParams.OtherSpecialty;
        if (updateParams.SubSpecialty !== undefined) hospitalDoctorData.SubSpecialty = updateParams.SubSpecialty;
        hospitalDoctorData.type = updateParams.type || '1';

        await this.hospitalDoctorRepository.save(hospitalDoctorData);
      }

      // 儲存醫療院所個管員資料
      if (updateParams.ROLE_TYPE === '7') {
        let CaseManagerData = await this.hospitalCaseManagerRepository.findOneBy({ Account: oldusername });
        if (!CaseManagerData) {
          CaseManagerData = this.hospitalCaseManagerRepository.create({ Account: oldusername });
        }

        // 更新 HospitalCaseManager 欄位資料
        if (newusername !== oldusername) CaseManagerData.Account = newusername;
        if (updateParams.OrganCode !== undefined) CaseManagerData.OrganCode = updateParams.OrganCode;
        if (updateParams.C_NAME !== undefined) CaseManagerData.Name = updateParams.C_NAME;
        // if (updateParams.NEW_USERNAME !== undefined) CaseManagerData.Account = updateParams.NEW_USERNAME;

        await this.hospitalCaseManagerRepository.save(CaseManagerData);
      }

      return { user_name: newusername };
    } catch (error) {
      throw new BadRequestException(error.message || '帳號更新失敗');
    }
  }

  // 建立醫師資料
  async addDoctorData(updateParams: any): Promise<any> {
    try {
      const username = updateParams.USERNAME;

      // 查詢醫師是否存在(如果不存在就建立一筆新的資料)
      let hospitalDoctorData = await this.hospitalDoctorRepository.findOne({ where: { account: username } });

      if (!hospitalDoctorData) {
        hospitalDoctorData = this.hospitalDoctorRepository.create({
          account: username,
          organCode: updateParams.OrganCode,
          doctorName: updateParams.C_NAME,
          type: '1',
        });

        await this.hospitalDoctorRepository.save(hospitalDoctorData);
      }

      return hospitalDoctorData;
    } catch (error) {
      throw new BadRequestException(error.message || '醫師資料更新失敗');
    }
  }

  // 維護個人資料
  async updatePersonalData(updateParams: any): Promise<any> {
    try {
      const username = updateParams.USERNAME;

      // 查詢帳號是否存在(必須存在)
      const accountData = await this.accountRepository.findOne({ where: { USERNAME: username } });
      if (!accountData) {
        throw new NotFoundException('帳號不存在');
      }

      // 更新 Account 欄位
      accountData.LAST_UPDATED_BY = updateParams.ACCOUNT_ID;
      accountData.LAST_UPDATED = new Date();
      accountData.C_NAME = updateParams.C_NAME;
      accountData.IDNO = updateParams.IDNO;
      accountData.EMAIL = updateParams.EMAIL;
      accountData.JOBTITLE = updateParams.JOBTITLE;
      accountData.CELLPHONE = updateParams.CELLPHONE;

      await this.accountRepository.save(accountData);

      return { success: true };
    } catch (error) {
      throw new BadRequestException(error.message || '帳號更新失敗');
    }
  }

  // 變更帳號狀態
  async changeAccountStatus(
    data: {
      account_id: number;
      status: string;
      ModifyUser: number;
      note: string;
    }
  ): Promise<{ ACCOUNT_ID: number }> {

    // 確保傳入資料的完整性，這裡只更新 OrganStatus、ModifyUser 和 ModifyDT
    const completeData: any = {
      STATUS: data.status,
      LAST_UPDATED_BY: data.ModifyUser,
      LAST_UPDATED: new Date(),
      NOTE: data.note
    };

    // 紀錄帳號停用/啟用時間
    if (data.status === 'N') {
      completeData.ENDDT = new Date();
    } else if (data.status === 'Y') {
      completeData.ENDDT = null;
    }

    const existingRecord = await this.accountRepository.findOne({
      where: {
        ACCOUNT_ID: data.account_id,
      },
    });

    // 資料[變更]
    if (existingRecord) {
      if (!existingRecord.CREATED_BY) {
        completeData.CREATED_BY = existingRecord.LAST_UPDATED_BY;
      }
      if (!existingRecord.DATE_CREATED) {
        completeData.CreateDT = existingRecord.LAST_UPDATED;
      }
      await this.accountRepository.update(existingRecord.ACCOUNT_ID, completeData);
    } else {
      // 資料不存在，丟出具體錯誤
      throw new Error(`找不到 OrganCode 為 ${data.account_id} 的記錄`);
    }

    return { ACCOUNT_ID: data.account_id };
  }

  async findByUsername(
    username: string,
  ): Promise<{
    account_id: number;
    useraccount: number;
    username: string;
    unit_id: number;
    role_type: number;
    password_hash: string;
    failedloginattempts: number;
    priorityHospcode: string;
    TransferHospsName: string;
    priorityCitycode: string;
    priorityAreacode: string;
    ProcessUnit: string;
  } | undefined> {
    return this.accountRepository
      .createQueryBuilder('account')
      .leftJoin(
        'HospitalOrgan',
        'hospitalOrgan',
        'hospitalOrgan.OrganSno = account.UNIT_ID',
      )
      .select([
        'account.ACCOUNT_ID AS account_id',
        'account.USERNAME AS useraccount',
        'account.C_NAME AS username',
        'account.UNIT_ID AS unit_id',
        'account.ROLE_TYPE AS role_type',
        'account.PASSWORD_HASH AS password_hash',
        'account.FailedLoginAttempts AS failedloginattempts',
        'hospitalOrgan.OrganCode AS priorityHospcode',
        'hospitalOrgan.OrganName AS TransferHospsName',
        'hospitalOrgan.OrganCityCode AS priorityCitycode',
        'hospitalOrgan.OrganAreaCode AS priorityAreacode',
        'hospitalOrgan.OrganRole AS ProcessUnit',
      ])
      .where('account.USERNAME = :username', { username })
      .getRawOne();
  }

  async searchby(searchParams: any) {
    const query = this.accountRepository
      .createQueryBuilder('account')
      .select([
        'account.account_id',
        'account.unit_id',
        'account.username',
        'account.c_name',
        'account.idno',
        'account.email',
        'account.cellphone',
        'account.date_created',
        'account.last_updated',
        'account.status'
      ]);

    if (searchParams.username) {
      query.andWhere('account.username = :username', {
        username: searchParams.username,
      });
    }

    if (searchParams.c_name) {
      query.andWhere('account.c_name = :c_name', {
        c_name: searchParams.c_name,
      });
    }

    if (searchParams.idno) {
      query.andWhere('account.idno = :idno', {
        idno: searchParams.idno,
      });
    }

    if (searchParams.email) {
      query.andWhere('account.email = :email', {
        email: searchParams.email,
      });
    }

    if (searchParams.cellphone) {
      query.andWhere('account.cellphone = :cellphone', {
        cellphone: searchParams.cellphone,
      });
    }

    if (searchParams.date_created_sdate && searchParams.date_created_edate) {
      query.andWhere(`
          CAST(account.DATE_CREATED AS datetime) >= DATEADD(HOUR, 8, :date_created_sdate) AND 
          CAST(account.DATE_CREATED AS datetime) < DATEADD(DAY, 1, DATEADD(HOUR, 8, :date_created_edate))
      `);
      query.setParameters({
        date_created_sdate: searchParams.date_created_sdate,
        date_created_edate: searchParams.date_created_edate
      });
    }

    if (searchParams.last_updated_sdate && searchParams.last_updated_ddate) {
      query.andWhere(`
          CAST(account.LAST_UPDATED AS datetime) >= DATEADD(HOUR, 8, :last_updated_sdate) AND 
          CAST(account.LAST_UPDATED AS datetime) < DATEADD(DAY, 1, DATEADD(HOUR, 8, :last_updated_ddate))
      `);
      query.setParameters({
        last_updated_sdate: searchParams.last_updated_sdate,
        last_updated_ddate: searchParams.last_updated_ddate
      });
    }


    const result = await query.getRawMany();
    return result;
  }

  async search(searchParams: any) {
    const query = this.accountRepository
      .createQueryBuilder('account')
      .leftJoin(
        'HospitalOrgan',
        'organ',
        'organ.OrganSno = account.unit_id'
      )
      .leftJoin(
        'HospitalDoctor',
        'doctor',
        'doctor.account = account.username'
      )
      .leftJoin(
        'HospitalCaseManager',
        'casemng',
        'casemng.Account = account.username'
      )
      .leftJoin(
        'CaseManagerBinding',
        'binding',
        'binding.CaseManagerId = casemng.CaseManagerId'
      )
      .leftJoin(
        'HospitalDoctor',
        'doc',
        'doc.HospitalDoctorId = binding.DoctorId'
      )
      .leftJoin(
        (subQuery) => {
          return subQuery
            .from('ACCOUNT_LOGINLOG', 'log')
            .select([
              'log.account_id',
              'log.logintime',
              `ROW_NUMBER() OVER (PARTITION BY log.account_id ORDER BY log.logintime DESC) AS row_num`
            ]);
        },
        'log',
        'log.account_id = account.account_id AND log.row_num = 1' // 過濾只取最新的一筆記錄
      )
      .select([
        'account.account_id AS account_id',
        'account.username AS username',
        'account.role_type AS role_type',
        'account.c_name AS c_name',
        'account.cellphone AS cellphone',
        'account.status AS status',
        'account.unit_id AS unit_id',
        'account.email AS email',
        'account.idno AS idno',
        'account.jobtitle AS jobtitle',
        'doctor.Specialty AS Specialty',
        'doctor.SubSpecialty AS SubSpecialty',
        'doctor.OtherSpecialty AS OtherSpecialty',
        'organ.organname AS organname',
        'log.logintime AS logintime',
        `CASE WHEN binding.IsActive = 1 THEN doc.doctorName ELSE NULL END AS doctorName` // 綁定醫師姓名條件處理
      ])

    if (searchParams.account_id) {
      query.andWhere('account.account_id = :account_id', {
        account_id: searchParams.account_id,
      });
    }

    if (searchParams.username) {
      query.andWhere('account.username = :username', {
        username: searchParams.username,
      });
    }

    if (searchParams.unit_id) {
      query.andWhere('account.unit_id = :unit_id', {
        unit_id: searchParams.unit_id,
      });
    }

    //使用者角色
    if (searchParams.role_type && searchParams.role_type.length > 0) {
      query.andWhere('account.role_type IN (:...role_type)', {
        role_type: searchParams.role_type,
      });
    }

    query.orderBy('account.unit_id', 'ASC');

    const rawResult = await query.getRawMany();

    // 整理 doctorName，依 username 合併
    const grouped = Object.values(
      rawResult.reduce((acc: any, row: any) => {
        const key = row.username;
        if (!acc[key]) {
          acc[key] = { ...row, doctorName: [] };
        }

        // 合併 doctorName（排除 null 與重複）
        if (row.doctorName && !acc[key].doctorName.includes(row.doctorName)) {
          acc[key].doctorName.push(row.doctorName);
        }

        return acc;
      }, {})
    );

    // 將 doctorName 陣列轉成逗號分隔字串
    const finalResult = grouped.map((item: any) => ({
      ...item,
      doctorName: item.doctorName.length > 0 ? item.doctorName.join(', ') : null,
    }));

    return finalResult;
  }

  async accountMgmtSearch(searchParams: any) {
    const query = this.accountRepository
      .createQueryBuilder('account')
      .leftJoin(
        'HospitalOrgan',
        'organ',
        'organ.OrganSno = account.unit_id'
      )
      .leftJoin(
        'HospitalDoctor',
        'doctor',
        'doctor.account = account.username'
      )
      .leftJoin(
        'HospitalCaseManager',
        'casemng',
        'casemng.Account = account.username'
      )
      .leftJoin(
        'CaseManagerBinding',
        'binding',
        'binding.CaseManagerId = casemng.CaseManagerId'
      )
      .leftJoin(
        'HospitalDoctor',
        'doc',
        'doc.HospitalDoctorId = binding.DoctorId'
      )
      .leftJoin(
        (subQuery) => {
          return subQuery
            .from('ACCOUNT_LOGINLOG', 'log')
            .select([
              'log.account_id',
              'log.logintime',
              `ROW_NUMBER() OVER (PARTITION BY log.account_id ORDER BY log.logintime DESC) AS row_num`
            ]);
        },
        'log',
        'log.account_id = account.account_id AND log.row_num = 1'
      )
      .select([
        'account.account_id AS account_id', //帳號主KEY
        'account.username AS username', //帳號
        'account.role_type AS role_type', //使用者角色
        'account.c_name AS c_name', //姓名
        'account.cellphone AS cellphone', //電話
        'account.status AS status', //狀態
        'account.unit_id AS unit_id', //所屬單位(同OrganSno)
        'account.email AS email', //電子信箱
        'account.idno AS idno', //身分證字號
        'account.jobtitle AS jobtitle', //職稱
        'doctor.Specialty AS Specialty', //專科別
        'doctor.SubSpecialty AS SubSpecialty', //次專科別
        'doctor.OtherSpecialty AS OtherSpecialty', //其他專科
        'organ.organname AS organname', //單位名稱
        'organ.organrole AS organtype', //單位類型
        'log.logintime AS logintime', //最後登入時間
        'organ.organcode AS organcode', //單位代碼
        `CASE WHEN binding.IsActive = 1 THEN doc.doctorName ELSE NULL END AS doctorName` // 綁定醫師姓名條件處理
      ]);

    // 各種搜尋條件
    if (searchParams.c_name) {
      query.andWhere('account.c_name = :c_name', {
        c_name: searchParams.c_name,
      });
    }

    if (searchParams.role_type && searchParams.role_type.length > 0) {
      query.andWhere('account.role_type IN (:...role_type)', {
        role_type: searchParams.role_type,
      });
    }

    if (searchParams.status && searchParams.status.length > 0) {
      query.andWhere('account.status IN (:...status)', {
        status: searchParams.status,
      });
    }

    if (searchParams.unit_id && searchParams.unit_id.length > 0) {
      query.andWhere('account.unit_id IN (:...unit_id)', {
        unit_id: searchParams.unit_id,
      });
    }

    if (searchParams.username) {
      query.andWhere('account.username = :username', {
        username: searchParams.username,
      });
    }

    if (searchParams.organname) {
      query.andWhere('organ.organname LIKE :organname', {
        organname: `%${searchParams.organname.trim()}%`,
      });
    }

    if (searchParams.organtype && searchParams.organtype.length > 0) {
      query.andWhere('organ.OrganRole IN (:...organtype)', {
        organtype: searchParams.organtype,
      });
    }

    if (searchParams.city_area_a) {
      query.andWhere('organ.organcitycode = :city_area_a', {
        city_area_a: searchParams.city_area_a,
      });
    }

    query.orderBy('account.unit_id', 'ASC');

    const rawResult = await query.getRawMany();

    // 整理 doctorName，依 username 合併
    const grouped = Object.values(
      rawResult.reduce((acc: any, row: any) => {
        const key = row.username;
        if (!acc[key]) {
          acc[key] = { ...row, doctorName: [] };
        }

        // 合併 doctorName（排除 null 與重複）
        if (row.doctorName && !acc[key].doctorName.includes(row.doctorName)) {
          acc[key].doctorName.push(row.doctorName);
        }

        return acc;
      }, {})
    );

    // 將 doctorName 陣列轉成逗號分隔字串
    const finalResult = grouped.map((item: any) => ({
      ...item,
      doctorName: item.doctorName.length > 0 ? item.doctorName.join(', ') : null,
    }));

    return finalResult;
  }


  // async accountMgmtSearch(searchParams: any) {
  //   const query = this.accountRepository
  //     .createQueryBuilder('account')
  //     .leftJoin(
  //       'HospitalOrgan',
  //       'organ',
  //       'organ.OrganSno = account.unit_id'
  //     )
  //     .leftJoin(
  //       'HospitalDoctor',
  //       'doctor',
  //       'doctor.account = account.username'
  //     )
  //     .leftJoin(
  //       (subQuery) => {
  //         return subQuery
  //           .from('ACCOUNT_LOGINLOG', 'log')
  //           .select([
  //             'log.account_id',
  //             'log.logintime',
  //             `ROW_NUMBER() OVER (PARTITION BY log.account_id ORDER BY log.logintime DESC) AS row_num`
  //           ]);
  //       },
  //       'log',
  //       'log.account_id = account.account_id AND log.row_num = 1' // 過濾只取最新的一筆記錄
  //     )
  //     .select([
  //       'account.account_id AS account_id', //帳號主KEY
  //       'account.username AS username', //帳號
  //       'account.role_type AS role_type', //使用者角色
  //       'account.c_name AS c_name', //姓名
  //       'account.cellphone AS cellphone', //電話
  //       'account.status AS status', //狀態
  //       'account.unit_id AS unit_id', //所屬單位(同OrganSno)
  //       'account.email AS email', //電子信箱
  //       'account.idno AS idno', //身分證字號
  //       'account.jobtitle AS jobtitle', //職稱
  //       'doctor.Specialty AS Specialty', //專科別
  //       'doctor.SubSpecialty AS SubSpecialty', //次專科別
  //       'doctor.OtherSpecialty AS OtherSpecialty', //其他專科
  //       'organ.organname AS organname', //單位名稱
  //       'organ.organrole AS organtype', //單位類型
  //       'log.logintime AS logintime', //最後登入時間
  //       'organ.organcode AS organcode', //單位代碼
  //     ])

  //   //姓名
  //   if (searchParams.c_name) {
  //     query.andWhere('account.c_name = :c_name', {
  //       c_name: searchParams.c_name,
  //     });
  //   }

  //   //使用者角色
  //   if (searchParams.role_type && searchParams.role_type.length > 0) {
  //     query.andWhere('account.role_type IN (:...role_type)', {
  //       role_type: searchParams.role_type,
  //     });
  //   }

  //   //狀態
  //   if (searchParams.status && searchParams.status.length > 0) {
  //     query.andWhere('account.status IN (:...status)', {
  //       status: searchParams.status,
  //     });
  //   }

  //   //所屬單位(同OrganSno)
  //   if (searchParams.unit_id && searchParams.unit_id.length > 0) {
  //     query.andWhere('account.unit_id IN (:...unit_id)', {
  //       unit_id: searchParams.unit_id,
  //     });
  //   }

  //   //帳號
  //   if (searchParams.username) {
  //     query.andWhere('account.username = :username', {
  //       username: searchParams.username,
  //     });
  //   }

  //   // 單位名稱(模糊搜尋)
  //   if (searchParams.organname) {
  //     query.andWhere('organ.organname LIKE :organname', {
  //       organname: `%${searchParams.organname.trim()}%`,
  //     });
  //   }

  //   //單位類型
  //   if (searchParams.organtype && searchParams.organtype.length > 0) {
  //     query.andWhere('organ.OrganRole IN (:...organtype)', {
  //       organtype: searchParams.organtype,
  //     });
  //   }

  //   //縣市
  //   if (searchParams.city_area_a) {
  //     query.andWhere('organ.organcitycode = :city_area_a', {
  //       city_area_a: searchParams.city_area_a,
  //     });
  //   }

  //   // 根據unit_id排序
  //   query.orderBy('account.unit_id', 'ASC');

  //   const result = await query.getRawMany();
  //   return result;
  // }

  async accountMgmtOrganList(searchParams: any) {
    const query = this.hospitalOrganRepository
      .createQueryBuilder('organ')
      .select([
        'organ.OrganSno AS OrganSno',
        'organ.OrganName AS OrganName',
        'organ.OrganRole AS OrganRole',
        'organ.OrganCode AS OrganCode'
      ]);

    // 檢查 CityCode 是否為空字串，如果不是才加上條件
    if (searchParams.CityCode !== '') {
      query.where('organ.OrganCityCode = :CityCode', { CityCode: searchParams.CityCode });
    }

    // 檢查 OrganType 是否存在且不是空，只有存在的情況下才加上條件
    if (searchParams.OrganType && searchParams.OrganType.length > 0) {
      query.andWhere('organ.OrganRole IN (:...OrganType)', { OrganType: searchParams.OrganType });
    }

    const result = await query.getRawMany();
    return result;
  }

  async validateUser(username: string): Promise<any> {
    const user = await this.findByUsername(username);
    if (user) {
      const {
        ...result } = user;
      return result;
    }
    return null;
  }

  // 更新密碼
  async updatePassword(username: string, password: string): Promise<Account> {
    const account = await this.findFirst(username);

    if (!account) {
      throw new Error('找不到此使用者帳號');
    }

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(password, salt);  // 使用 salt 將明文密碼進行雜湊處理

    account.EFFDT = account.IS_FIRST ? new Date() : account.EFFDT;
    account.PASSWORD_HASH = hashedPassword;
    account.PASSWORD_SALT = salt;
    account.PASSWORD_MODIFY_DT = new Date();
    account.LAST_UPDATED = new Date();
    account.IS_FIRST = false;

    // 存入密碼
    this.accountRepository.save(account)

    return account;
  }

  // 更新登入失敗次數
  async updateFailedLoginAttempts(username: string, failedlogin: number): Promise<Account> {
    const account = await this.findFirst(username);

    if (!account) {
      throw new Error('找不到此使用者帳號');
    }

    account.FailedLoginAttempts = failedlogin;

    return this.accountRepository.save(account);
  }

  // 更新帳戶鎖定時間
  async updateAccountStatus(username: string, status: string, lockoutTime: Date | null): Promise<Account> {
    const account = await this.findFirst(username);

    if (!account) {
      throw new Error('找不到此使用者帳號');
    }

    account.STATUS = status;
    account.LockoutUntil = lockoutTime

    return this.accountRepository.save(account);
  }

  // 生成隨機驗證碼
  private generateVerificationCode(): string {
    return crypto.randomInt(100000, 999999).toString(); // 生成六位隨機數字驗證碼
  }

  // 發送信箱密碼變更驗證碼
  async sendVerificationCode(username: string) {
    const account = await this.findFirst(username);

    if (!account) {
      throw new Error('找不到此使用者帳號');
    }

    if (account.EMAIL) {
      const verificationCode = this.generateVerificationCode();
      await this.verificaioncodelogRepository.save({
        Email: account.EMAIL,
        VerificationCode: verificationCode,
        CreatedAt: new Date(),
        IsValid: true, // 初始設定為有效
      });

      // 發送 Email
      await this.mailerService.sendMail({
        to: account.EMAIL,
        subject: '幼兒專責系統首次登入帳號驗證碼',
        text: `您的 幼兒專責系統 帳號驗證碼是：${verificationCode}，此信件認證碼將於10分鐘後失效，敬請儘速完成登入密碼變更作業。此為系統自動發送，請勿直接回覆。 `,
      });
    }

  }

  // 檢查驗證碼是否在有效期內
  async validateVerificationCode(
    username: string,
    verificationCode: string,
  ): Promise<void> {
    const account = await this.findFirst(username);
    const log = await this.verificaioncodelogRepository.findOne({
      where: {
        Email: account.EMAIL,
        VerificationCode: verificationCode,
        IsValid: true,
      },
      order: {
        CreatedAt: 'DESC', // 按照最新的記錄進行檢查
      },
    });

    if (!log) {
      throw new BadRequestException('Email 驗證碼無效或已過期');
    }

    const now = new Date();
    const createdAt = log.CreatedAt;

    // 檢查是否超過 10 分鐘
    const diff = (now.getTime() - createdAt.getTime()) / 1000 / 60; // 時間差（分鐘）
    if (diff > 10) {
      throw new BadRequestException('Email 驗證碼已過期');
    }
  }

  // 使用者登入紀錄
  async updateLoginLogs(info: {
    sessionId: string;
    accountId: number;
    ip: string;
    loginTime: Date;
  }) {
    await this.loginLogRepository.insert({
      SESSIONID: info.sessionId,
      ACCOUNT_ID: info.accountId,
      IP: info.ip,
      KICK: false, // 預設為 false，代表不是被踢出登入的紀錄
      LOGINTIME: info.loginTime,
    });
  }

  // 使用者登出紀錄
  async updateLogoutLogs(sessionId: string, kick: boolean) {
    await this.loginLogRepository.update(
      { SESSIONID: sessionId }, // 條件
      {
        SESSIONEXPTIME: new Date(), // 更新欄位
        KICK: kick
      }
    );
  }
}
