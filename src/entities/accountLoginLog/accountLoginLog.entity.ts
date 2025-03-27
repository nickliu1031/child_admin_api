import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('ACCOUNT_LOGINLOG')
export class AccountLoginLog {
  @PrimaryGeneratedColumn('increment')
  ACCOUNT_LOGINLOG_ID: number;

  @Column({ type: 'nvarchar', length: 255 })
  SESSIONID: string;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  ACCOUNT_ID: number;

  @Column({ type: 'nvarchar', length: 100 })
  IP: string;

  @Column({ type: 'bit' })
  KICK: boolean;

  @Column({ type: 'datetime' })
  LOGINTIME: Date;

  @Column({ type: 'datetime' })
  SESSIONECPTIME: Date;
}
