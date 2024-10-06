import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('ACCOUNT_LOGINLOG')
export class AccountLoginLog {
  @PrimaryGeneratedColumn('increment')
  accountLoginLogId: number;

  @Column({ type: 'nvarchar', length: 255 })
  sessionId: string;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  accountId: number;

  @Column({ type: 'nvarchar', length: 100 })
  ip: string;

  @Column({ type: 'bit' })
  kick: boolean;

  @Column({ type: 'datetime' })
  loginTime: Date;

  @Column({ type: 'datetime' })
  sessionExpireTime: Date;
}
