import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('CASE_ACCEPT_LIST')
export class CaseAcceptList {
  @PrimaryGeneratedColumn()
  caseAcceptListId: number;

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

  @Column({ type: 'numeric', precision: 10, scale: 0 })

  priorityListId: number;

  @Column({ type: 'nvarchar', length: 1 })
  status: string;

  @Column({ type: 'nvarchar', length: 200 })
  statusOther: string;

  @Column({ type: 'bit' })
  createdByHealth: boolean;
}
