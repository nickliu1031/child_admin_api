import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PasswordHistory } from './passwordHistory.entity';

@Injectable()
export class PasswordHistoryService {
  constructor(
    @InjectRepository(PasswordHistory)
    private readonly passwordHistoryRepository: Repository<PasswordHistory>,
  ) { }

  async getPasswordHistory(ACCOUNT_ID: number): Promise<PasswordHistory[]> {
    return this.passwordHistoryRepository.find({ where: { ACCOUNT_ID } });
  }

  async updatePasswordHistory(searchParams: any): Promise<PasswordHistory> {
    const passwordHistory = new PasswordHistory();
    passwordHistory.ACCOUNT_ID = searchParams.ACCOUNT_ID;
    passwordHistory.PASSWORD_HASH = searchParams.PASSWORD_HASH;
    passwordHistory.PASSWORD_MODIFY_DT = new Date();

    return this.passwordHistoryRepository.save(passwordHistory);
  }

  async search(account_id: number) {
    const query = this.passwordHistoryRepository
      .createQueryBuilder('history')
      .select([
        'history.ID',
        'history.ACCOUNT_ID',
        'history.PASSWORD_HASH',
        'history.PASSWORD_MODIFY_DT',
      ])
      .where('history.ACCOUNT_ID = :account_id', { account_id })
      .orderBy('history.PASSWORD_MODIFY_DT', 'DESC')
      .take(3); // 使用 take(3) 等效於 SQL Server 的 TOP 3
  
    return await query.getMany(); // 直接回傳查詢結果
  }
}