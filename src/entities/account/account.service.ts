import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Account } from './account.entity';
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

  async findByUsername(
    username: string,
    // pass: string,
  ): Promise<{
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
      // .andWhere('account.PASSWORD_HASH = :pass', { pass })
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
        'log.account_id = account.account_id AND log.row_num = 1' // 过滤只取最新的一条记录
      )
      .select([
        'account.account_id',
        'account.username',
        'account.role_type',
        'account.c_name',
        'account.cellphone',
        'account.status',
        'account.unit_id',
        'account.email',
        'doctor.specialty',
        'doctor.subspecialty',
        'organ.organname',
        'log.logintime',
      ]);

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

    // const salt = 10;
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(password, salt);  // 使用 salt 將明文密碼進行雜湊處理

    account.PASSWORD_HASH = hashedPassword;
    // account.PASSWORD_SALT = salt.toString();
    account.PASSWORD_SALT = salt;
    account.PASSWORD_MODIFY_DT = new Date();
    account.LAST_UPDATED = new Date();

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
      throw new BadRequestException('Email驗證碼無效或已過期');
    }

    const now = new Date();
    const createdAt = log.CreatedAt;

    // 檢查是否超過 10 分鐘
    const diff = (now.getTime() - createdAt.getTime()) / 1000 / 60; // 時間差（分鐘）
    if (diff > 10) {
      throw new BadRequestException('Email驗證碼已過期');
    }
  }



}
