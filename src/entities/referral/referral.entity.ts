import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('Referral')
export class Referral {
  @PrimaryColumn({ type: 'uniqueidentifier' })
  ID: string; // 主鍵

  @Column({ type: 'uniqueidentifier', nullable: true })
  PrincipalID: string; // 主要ID

  @Column({ type: 'nvarchar', length: 30, nullable: true })
  ToothMI: string; // 牙齒MI

  @Column({ type: 'date', nullable: true })
  ToothExcuteDate: string; // 牙齒執行日期

  @Column({ type: 'bit', nullable: true })
  CheckJaundice1: boolean; // 黃疸檢查1

  @Column({ type: 'nvarchar', length: 30, nullable: true })
  CheckJaundice1Txt: string; // 黃疸檢查1說明

  @Column({ type: 'date', nullable: true })
  Jaundice1ExcuteDate: string; // 黃疸1執行日期

  @Column({ type: 'bit', nullable: true })
  CheckJaundice2: boolean; // 黃疸檢查2

  @Column({ type: 'date', nullable: true })
  Jaundice2ExcuteDate: string; // 黃疸2執行日期

  @Column({ type: 'bit', nullable: true })
  CheckJaundice3: boolean; // 黃疸檢查3

  @Column({ type: 'nvarchar', length: 30, nullable: true })
  CheckJaundice3Txt: string; // 黃疸檢查3說明

  @Column({ type: 'date', nullable: true })
  Jaundice3ExcuteDate: string; // 黃疸3執行日期

  @Column({ type: 'date', nullable: true })
  SDExcuteDate: string; // SD執行日期

  @Column({ type: 'bit', nullable: true })
  HighRisk: boolean; // 高風險

  @Column({ type: 'bit', nullable: true })
  Negligence: boolean; // 疏忽

  @Column({ type: 'nvarchar', length: 30, nullable: true })
  ReportNum: string; // 報告編號

  @Column({ type: 'date', nullable: true })
  SuspectedExcuteDate: string; // 疑似執行日期

  @Column({ type: 'datetime', nullable: true })
  CreateDate: Date; // 建立日期

  @Column({ type: 'nvarchar', length: 30, nullable: true })
  CheckJaundice2Txt: string; // 黃疸檢查2說明

  @Column({ type: 'bit', nullable: true })
  CheckJaundice4: boolean; // 黃疸檢查4

  @Column({ type: 'date', nullable: true })
  Jaundice4ExcuteDate: string; // 黃疸4執行日期

  @Column({ type: 'date', nullable: true })
  JaundiceExcuteDate: string; // 黃疸執行日期

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  DBil: string; // DBil

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  DTBil: string; // DTBil

  @Column({ type: 'bit', nullable: true })
  SelfDetection: boolean; // 自我檢測

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  ToothMemo: string; // 牙齒備註

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  JaundiceMemo: string; // 黃疸備註

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  SDMemo: string; // SD備註

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  SuspectedMemo: string; // 疑似備註

  @Column({ type: 'bit', nullable: true })
  IsDel: boolean;
}