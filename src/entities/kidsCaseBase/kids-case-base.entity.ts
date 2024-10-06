import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('KIDS_CASE_BASE')
export class KidsCaseBase {
  @PrimaryGeneratedColumn('uuid')
  kidsCaseBaseId: string;

  @Column({ type: 'numeric', precision: 5, scale: 0 })
  version: number;

  @Column({ type: 'nvarchar', length: 50 })
  createdBy: string;

  @Column({ type: 'datetime' })
  dateCreated: Date;

  @Column({ type: 'nvarchar', length: 50 })
  lastUpdatedBy: string;

  @Column({ type: 'datetime' })
  lastUpdated: Date;

  @Column({ type: 'varchar', length: 20 })
  sType: string;

  @Column({ type: 'nvarchar', length: 50 })
  name: string;

  @Column({ type: 'date' })
  brDt: Date;

  @Column({ type: 'nvarchar', length: 10 })
  cityCode: string;

  @Column({ type: 'nvarchar', length: 10 })
  countryCode: string;

  @Column({ type: 'nvarchar', length: 10 })
  vilgCode: string;

  @Column({ type: 'nvarchar', length: 10 })
  zipCode: string;

  @Column({ type: 'nvarchar', length: 100 })
  conTel: string;

  @Column({ type: 'nvarchar', length: 100 })
  conTel2: string;

  @Column({ type: 'nvarchar', length: 300 })
  conEmail: string;

  @Column({ type: 'nvarchar', length: 10 })
  conDirection: string;

  @Column({ type: 'nvarchar', length: 600 })
  visitDt: Date;

  @Column({ type: 'datetime' })
  id: number;

  @Column({ type: 'nvarchar', length: 10 })
  indo: string;

  @Column({ type: 'numeric', precision: 22, scale: 0 })
  doctorMatchDt: Date;

  @Column({ type: 'datetime' })
  caseId: number;

  @Column({ type: 'bit' })
  isMultipleBirths: boolean;
}
