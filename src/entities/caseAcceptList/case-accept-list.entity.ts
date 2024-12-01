import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('CASE_ACCEPT_LIST')
export class CaseAcceptList {
  @PrimaryGeneratedColumn()
  CASE_ACCEPT_LIST_ID: number;

  @Column({ type: 'numeric', precision: 5, scale: 0, default: 0 })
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
  APPLY_JOIN_CONTACT_ID: number;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  PRIORITY_LIST_ID: number;

  @Column({ type: 'nvarchar', length: 1 })
  STATUS: string;

  @Column({ type: 'nvarchar', length: 200 })
  STATUS_OTHER: string;

  @Column({ type: 'bit' })
  CREATED_BY_HEALTH: boolean;
}
