import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('Childs')
export class Childs {
  @PrimaryGeneratedColumn('uuid')
  ID: string; // uniqueidentifier, NOT NULL

  @Column({ type: 'uniqueidentifier', nullable: true })
  PrincipalID: string | null; // uniqueidentifier, NULLABLE

  @Column({ type: 'nvarchar', length: 5, nullable: true })
  CaseSource: string | null; // nvarchar(5), NULLABLE

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  IsNationality: string | null; // nvarchar(2), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  Nationality: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'bit', nullable: true })
  IsDisability: boolean | null; // bit, NULLABLE

  @Column({ type: 'bit', nullable: true })
  IsIllnessCard: boolean | null; // bit, NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  IllnessCard: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 2000, nullable: true })
  Summary: string | null; // nvarchar(2000), NULLABLE

  @Column({ type: 'date', nullable: true })
  CaseEndDate: Date | null; // date, NULLABLE

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  CaseEndReason: string | null; // nvarchar(2), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  CaseEndSummary: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'date', nullable: true })
  CaseEndReasonDate: Date | null; // date, NULLABLE

  @Column({ type: 'smalldatetime', nullable: true })
  CreateDate: Date | null; // smalldatetime, NULLABLE

  @Column({ type: 'datetime', nullable: true })
  ModifyDate: Date | null; // datetime, NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  ModifyUserName: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  ModifyUserID: number;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  Disease: string | null; // nvarchar(100), NULLABLE

  @Column({ type: 'date', nullable: true })
  DiseaseStartDate: Date | null; // date, NULLABLE

  @Column({ type: 'date', nullable: true })
  DiseaseEndDate: Date | null; // date, NULLABLE

  @Column({ type: 'bit', nullable: true })
  lifelong: boolean | null; // bit, NULLABLE

  @Column({ type: 'bit', nullable: true })
  IfHighRiskPlan: boolean | null; // bit, NULLABLE

  @Column({ type: 'uniqueidentifier', nullable: true })
  oldID: string | null; // uniqueidentifier, NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  CaseSourceText: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  CaseSourceText3: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  CaseSourceText4: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  CaseSourceText6: string | null; // nvarchar(50), NULLABLE
}
