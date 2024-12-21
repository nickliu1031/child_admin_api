import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('Child')
export class Child {
  @PrimaryGeneratedColumn('uuid')
  id: string; // uniqueidentifier, NOT NULL

  @Column({ type: 'uniqueidentifier', nullable: true })
  principalId: string | null; // uniqueidentifier, NULLABLE

  @Column({ type: 'nvarchar', length: 5, nullable: true })
  caseSource: string | null; // nvarchar(5), NULLABLE

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  isNationality: string | null; // nvarchar(2), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  nationality: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'bit', nullable: true })
  isDisability: boolean | null; // bit, NULLABLE

  @Column({ type: 'bit', nullable: true })
  isIllnessCard: boolean | null; // bit, NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  illnessCard: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 2000, nullable: true })
  summary: string | null; // nvarchar(2000), NULLABLE

  @Column({ type: 'date', nullable: true })
  caseEndDate: Date | null; // date, NULLABLE

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  caseEndReason: string | null; // nvarchar(2), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  caseEndSummary: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'date', nullable: true })
  caseEndReasonDate: Date | null; // date, NULLABLE

  @Column({ type: 'smalldatetime', nullable: true })
  createDate: Date | null; // smalldatetime, NULLABLE

  @Column({ type: 'datetime', nullable: true })
  modifyDate: Date | null; // datetime, NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  modifyUserName: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'uniqueidentifier', nullable: true })
  modifyUserId: string | null; // uniqueidentifier, NULLABLE

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  disease: string | null; // nvarchar(100), NULLABLE

  @Column({ type: 'date', nullable: true })
  diseaseStartDate: Date | null; // date, NULLABLE

  @Column({ type: 'date', nullable: true })
  diseaseEndDate: Date | null; // date, NULLABLE

  @Column({ type: 'bit', nullable: true })
  lifelong: boolean | null; // bit, NULLABLE

  @Column({ type: 'bit', nullable: true })
  ifHighRiskPlan: boolean | null; // bit, NULLABLE

  @Column({ type: 'uniqueidentifier', nullable: true })
  oldId: string | null; // uniqueidentifier, NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  caseSourceText: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  caseSourceText3: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  caseSourceText4: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  caseSourceText6: string | null; // nvarchar(50), NULLABLE
}
