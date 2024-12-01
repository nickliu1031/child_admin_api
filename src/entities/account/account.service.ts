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
  ) {}

  // async create(data: Partial<Account>): Promise<Account> {
  //   const newAccount = this.accountRepository.create(data);
  //   return this.accountRepository.save(newAccount);
  // }
  // async create(data: Partial<Account>): Promise<Account> {
  //   //console.log(data);
  //   const salt = await bcrypt.genSalt();
  //   const hashedPassword = await bcrypt.hash(data.passwordHash, salt);
  //   const newAccount = this.accountRepository.create({
  //     ...data,
  //     PASSWORD_HASH: data.PASSWORD_HASH,
  //     PASSWORD_SALT: data.PASSWORD_SALT,
  //   });
  //   return this.accountRepository.save(newAccount);

    
  // }

  async findAll(): Promise<Account[]> {
    return this.accountRepository.find();
  }

  async findOne(accountId: number): Promise<Account> {
    return this.accountRepository.findOneBy({ ACCOUNT_ID: accountId });
  }

  async findFirst(username: string): Promise<Account> {
    return this.accountRepository.findOneBy({ USERNAME: username });
  }

  // async findByUsername(
  //   username: string,
  //   pass: string,
  // ): Promise<Account | undefined> {
  //   return this.accountRepository.findOne({
  //     where: { USERNAME: username, PASSWORD_HASH: pass },
  //   });
  // }

  async findByUsername(
    username: string,
    pass: string,
  ): Promise<{ 
    useraccount: number; 
    //PASSWORD_SALT: string; 
    //PASSWORD_HASH: string; 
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
        'hospitalOrgan.OrganCode AS priorityHospcode',
        'hospitalOrgan.OrganName AS TransferHospsName',
        'hospitalOrgan.OrganCityCode AS priorityCitycode',
        'hospitalOrgan.OrganAreaCode AS priorityAreacode',
        'hospitalOrgan.OrganRole AS ProcessUnit'
      ])
      .where('account.USERNAME = :username', { username })
      .andWhere('account.PASSWORD_HASH = :pass', { pass })
      .getRawOne();
  }

  

  async search(searchParams: any) {
    const query = this.accountRepository
      .createQueryBuilder('account')
      .select(['account.accountId', 'account.username', 'account.cName']);

    if (searchParams.username) {
      query.andWhere('account.username = :username', {
        username: searchParams.username,
      });
    }

    return query.getMany();
  }

  async validateUser(username: string, password: string): Promise<any> {
    const user = await this.findByUsername(username, password);
    console.log(user);
    if (user) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { 
        //PASSWORD_HASH, 
        //PASSWORD_SALT, 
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
    const hashedPassword = await bcrypt.hash(password, salt);

    account.PASSWORD_HASH = hashedPassword;
    account.PASSWORD_SALT = salt;
    account.LAST_UPDATED = new Date();

    return this.accountRepository.save(account);
  }

  // 生成隨機驗證碼
  private generateVerificationCode(): string {
    return crypto.randomInt(100000, 999999).toString(); // 生成六位隨機數字驗證碼
  }

  // 發送信箱密碼變更驗證碼
  async sendVerificationCode(username: string){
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
