import { Entity, Column, PrimaryGeneratedColumn, VersionColumn } from 'typeorm';

@Entity('ACCOUNT')
export class Account {
  @PrimaryGeneratedColumn({ type: 'numeric' })
  ACCOUNT_ID: number;

  @VersionColumn({ type: 'int' })
  VERSION: number;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  CREATED_BY: number;

  @Column({ type: 'datetime' })
  DATE_CREATED: Date;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  LAST_UPDATED_BY: number;

  @Column({ type: 'datetime' })
  LAST_UPDATED: Date;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  UNIT_ID: number;

  @Column({ type: 'nvarchar', length: 100 })
  USERNAME: string;

  @Column({ type: 'nvarchar', length: 100 })
  C_NAME: string;

  @Column({ type: 'nvarchar', length: 10 })
  IDNO: string;

  @Column({ type: 'nvarchar', length: 128 })
  EMAIL: string;

  @Column({ type: 'nvarchar', length: 128 })
  CELLPHONE: string;

  @Column({ type: 'nvarchar', length: 50 })
  JOBTITLE: string;

  @Column({ type: 'nvarchar', length: 100 })
  PASSWORD_HASH: string;

  @Column({ type: 'nvarchar', length: 100 })
  PASSWORD_SALT: string;

  @Column({ type: 'datetime', nullable: true }) // 記錄帳戶變更時間
  PASSWORD_MODIFY_DT: Date | null;

  @Column({ type: 'datetime' })
  EFFDT: Date;

  @Column({ type: 'datetime' })
  ENDDT: Date;

  @Column({ type: 'nvarchar', length: 2000 })
  NOTE: string;

  @Column({ type: 'char', length: 1 })
  STATUS: string;

  @Column({ type: 'nvarchar', length: 10 })
  CNTCODE: string;

  @Column({ type: 'nvarchar', length: 10 })
  TWNSPCODE: string;

  @Column({ type: 'nvarchar', length: 10 })
  VILGCODE: string;

  @Column({ type: 'nvarchar', length: 200 })
  ADDR: string;

  @Column({ type: 'bit' })
  IS_FIRST: boolean;

  @Column({ type: 'nvarchar', length: 10 })
  ROLE_TYPE: string;

  @Column({ type: 'int', default: 0 }) // 記錄連續登入失敗次數
  FailedLoginAttempts: number;

  @Column({ type: 'datetime', nullable: true }) // 記錄帳戶鎖定的截止時間
  LockoutUntil: Date | null;

  @Column({ type: 'nvarchar', length: 30, nullable: true }) // hca序號
  DoctorCard: string;

  @Column({ type: 'nvarchar', length: 2000, nullable: true }) // chc序號
  ChcCard: string;
}
