import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Account } from './account.entity';

@Injectable()
export class AccountService {
  constructor(
    @InjectRepository(Account)
    private accountRepository: Repository<Account>,
  ) {}

  async create(data: Partial<Account>): Promise<Account> {
    const newAccount = this.accountRepository.create(data);
    return this.accountRepository.save(newAccount);
  }

  async findAll(): Promise<Account[]> {
    return this.accountRepository.find();
  }

  async findOne(accountId: number): Promise<Account> {
    return this.accountRepository.findOneBy({ accountId });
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
}
