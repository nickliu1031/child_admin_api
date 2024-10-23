import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('PRIORITY_LIST')
export class PriorityList {
  @PrimaryGeneratedColumn()
  priorityListId: number;

  @Column({ type: 'numeric', precision: 5, scale: 0, default: 0 })
  version: number;

  @Column({ type: 'datetime' })
  dateCreated: Date;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  lastUpdatedBy: number;

  @Column({ type: 'datetime' })
  lastUpdated: Date;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  applyJoinContactId: number;

  @Column({ type: 'nvarchar', length: 12 })
  kidsHopsCode: string;

  @Column({ type: 'nvarchar', length: 200 })
  kidsHopsName: string;

  @Column({ type: 'nvarchar', length: 20 })
  kidsDoctorCode: string;

  @Column({ type: 'varchar', length: 100 })
  kidsDoctorName: string;

  @Column({ type: 'numeric', precision: 2, scale: 0 })
  seq: number;
}
