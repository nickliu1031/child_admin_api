import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('Referral')
export class OldReferral {
  @PrimaryColumn('uuid')
  ID: string;

  @Column('uniqueidentifier', { nullable: true })
  PrincipalID: string | null;  //formsheadID

  @Column('nvarchar', { length: 30, nullable: true })
  ToothMI: string | null;

  @Column('date', { nullable: true })
  ToothExcuteDate: Date | null;

  @Column('bit', { nullable: true })
  CheckJaundice1: boolean | null;

  @Column('nvarchar', { length: 30, nullable: true })
  CheckJaundice1Txt: string | null;

  @Column('date', { nullable: true })
  Jaundice1ExcuteDate: Date | null;

  @Column('bit', { nullable: true })
  CheckJaundice2: boolean | null;

  @Column('date', { nullable: true })
  Jaundice2ExcuteDate: Date | null;

  @Column('bit', { nullable: true })
  CheckJaundice3: boolean | null;

  @Column('nvarchar', { length: 30, nullable: true })
  CheckJaundice3Txt: string | null;

  @Column('date', { nullable: true })
  Jaundice3ExcuteDate: Date | null;

  @Column('date', { nullable: true })
  SDExcuteDate: Date | null;

  @Column('bit', { nullable: true })
  HighRisk: boolean | null;

  @Column('bit', { nullable: true })
  Negligence: boolean | null;

  @Column('nvarchar', { length: 30, nullable: true })
  ReportNum: string | null;

  @Column('date', { nullable: true })
  SuspectedExcuteDate: Date | null;

  @Column('datetime', { nullable: true })
  CreateDate: Date | null;

  @Column('nvarchar', { length: 30, nullable: true })
  CheckJaundice2Txt: string | null;

  @Column('bit', { nullable: true })
  CheckJaundice4: boolean | null;

  @Column('date', { nullable: true })
  Jaundice4ExcuteDate: Date | null;

  @Column('date', { nullable: true })
  JaundiceExcuteDate: Date | null;

  @Column('nvarchar', { length: 20, nullable: true })
  DBil: string | null;

  @Column('nvarchar', { length: 20, nullable: true })
  DTBil: string | null;

  @Column('bit', { nullable: true })
  SelfDetection: boolean | null;

  @Column('nvarchar', { length: 500, nullable: true })
  ToothMemo: string | null;

  @Column('nvarchar', { length: 500, nullable: true })
  JaundiceMemo: string | null;

  @Column('nvarchar', { length: 500, nullable: true })
  SDMemo: string | null;

  @Column('nvarchar', { length: 500, nullable: true })
  SuspectedMemo: string | null;
}
