import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('ACCOUNT_ROLE')
export class AccountRole {
  @PrimaryGeneratedColumn('increment')
  accountRoleId: number;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  createdBy: number;

  @Column({ type: 'datetime' })
  dateCreated: Date;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  lastUpdatedBy: number;

  @Column({ type: 'timestamp' })
  lastUpdated: Date;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  accountId: number;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  roleId: number;
}
