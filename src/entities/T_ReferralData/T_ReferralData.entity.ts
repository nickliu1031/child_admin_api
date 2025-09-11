import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('T_ReferralData')
export class T_ReferralData {
  @PrimaryColumn({ type: 'uniqueidentifier' })
  pkID: string; // 主鍵

  @Column({ type: 'int', nullable: true })
  ID: number; // 流水號

  @Column({ type: 'uniqueidentifier', nullable: true })
  FormHeadID: string; // 表單主檔ID

  @Column({ type: 'smalldatetime', nullable: true })
  FuncDate: Date; // 功能日期

  @Column({ type: 'smalldatetime', nullable: true })
  Birthday: Date; // 生日

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  PersonalID: string; // 身分證號

  @Column({ type: 'nvarchar', length: 60, nullable: true })
  Name: string; // 姓名

  @Column({ type: 'tinyint', nullable: true })
  Sex: number; // 性別

  @Column({ type: 'nvarchar', length: 40, nullable: true })
  Phone1: string; // 電話1

  @Column({ type: 'nvarchar', length: 40, nullable: true })
  Phone2: string; // 電話2

  @Column({ type: 'nvarchar', length: 8, nullable: true })
  City: string; // 城市

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  Address: string; // 地址

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  Category: string; // 類別

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  ICCode: string; // 身分證字號

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  HospitalID: string; // 醫院代碼

  @Column({ type: 'datetime', nullable: true })
  Created: Date; // 建立日期

  @Column({ type: 'tinyint', nullable: true })
  Col1: number;

  @Column({ type: 'tinyint', nullable: true })
  Col2: number;

  @Column({ type: 'tinyint', nullable: true })
  Col3: number;

  @Column({ type: 'tinyint', nullable: true })
  Col4: number;

  @Column({ type: 'tinyint', nullable: true })
  Col5: number;

  @Column({ type: 'tinyint', nullable: true })
  Col6: number;

  @Column({ type: 'tinyint', nullable: true })
  Col7: number;

  @Column({ type: 'tinyint', nullable: true })
  Col8: number;

  @Column({ type: 'tinyint', nullable: true })
  Col9: number;

  @Column({ type: 'tinyint', nullable: true })
  Col10: number;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  Col7Content: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  ColExt: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  ColExtContent: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  AssessID: string;

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  HealthResult: string;

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  GrowResult: string;

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  BodyResult: string;

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  DevelopResult: string;

  @Column({ type: 'nvarchar', length: 40, nullable: true })
  GrowReason: string;

  @Column({ type: 'nvarchar', length: 40, nullable: true })
  BobyReason: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  BodyGeneralReason: string;

  @Column({ type: 'nvarchar', length: 4, nullable: true })
  DevelopQuestionTimes: string;

  @Column({ type: 'tinyint', nullable: true })
  Question7: number;

  @Column({ type: 'tinyint', nullable: true })
  Question8: number;

  @Column({ type: 'tinyint', nullable: true })
  Question9: number;

  @Column({ type: 'tinyint', nullable: true })
  Question10: number;

  @Column({ type: 'tinyint', nullable: true })
  Question11: number;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  Height: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  Weight: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  Head: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  HeightPercent: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  WeightPercent: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  HeadPercent: string;

  @Column({ type: 'int', nullable: true })
  ImportID: number;

  @Column({ type: 'datetime', nullable: true })
  Updated: Date;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  ThirdId: string;

  @Column({ type: 'int', nullable: true })
  KeyInUserID: number;

  @Column({ type: 'int', nullable: true })
  Year: number;
}