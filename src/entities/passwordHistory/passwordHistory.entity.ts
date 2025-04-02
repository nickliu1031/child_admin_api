import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('Password_History')
export class PasswordHistory {
  @PrimaryGeneratedColumn()
  ID: number;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  ACCOUNT_ID: number;

  @Column({ type: 'nvarchar', length: 128 })
  PASSWORD_HASH: string;

  @Column({ type: 'datetime' })
  PASSWORD_MODIFY_DT: Date;
}