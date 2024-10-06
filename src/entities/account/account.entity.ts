import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('ACCOUNT')
export class Account {
  @PrimaryGeneratedColumn('increment')
  accountId: number;

  @Column({ type: 'numeric', precision: 5, scale: 0 })
  version: number;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  createdBy: number;

  @Column({ type: 'datetime' })
  dateCreated: Date;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  lastUpdatedBy: number;

  @Column({ type: 'datetime' })
  lastUpdated: Date;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  unitId: number;

  @Column({ type: 'nvarchar', length: 100 })
  username: string;

  @Column({ type: 'nvarchar', length: 100 })
  cName: string;

  @Column({ type: 'nvarchar', length: 10 })
  idNo: string;

  @Column({ type: 'nvarchar', length: 128 })
  email: string;

  @Column({ type: 'nvarchar', length: 128 })
  cellPhone: string;

  @Column({ type: 'nvarchar', length: 100 })
  passwordHash: string;

  @Column({ type: 'nvarchar', length: 100 })
  passwordSalt: string;

  @Column({ type: 'datetime' })
  endDt: Date;

  @Column({ type: 'integer' })
  status: number;

  @Column({ type: 'nvarchar', length: 10 })
  tinCode: string;

  @Column({ type: 'nvarchar', length: 10 })
  vilgCode: string;

  @Column({ type: 'nvarchar', length: 200 })
  addr: string;
}
