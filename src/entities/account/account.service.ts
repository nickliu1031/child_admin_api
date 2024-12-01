import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Account } from './account.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AccountService {
  constructor(
    @InjectRepository(Account)
    private accountRepository: Repository<Account>,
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
}
