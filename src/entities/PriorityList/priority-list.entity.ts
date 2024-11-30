import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('PRIORITY_LIST')
export class PriorityList {
  @PrimaryGeneratedColumn({ type: 'numeric' })
  PRIORITY_LIST_ID: number;

  @Column({ type: 'numeric', precision: 5, scale: 0 })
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

  @Column({ type: 'nvarchar', length: 12, nullable: true })
  KIDS_HOPS_CODE: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  KIDS_HOPS_NAME: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  KIDS_DOCTOR_CODE: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  KIDS_DOCTOR_NAME: string;

  @Column({ type: 'numeric', precision: 2, scale: 0, nullable: true })
  SEQ: number;
}
