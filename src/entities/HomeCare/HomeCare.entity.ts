import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('HomeCare')
export class HomeCare {
  @PrimaryColumn({ type: 'uniqueidentifier' })
  ID: string; // 主鍵

  @Column({ type: 'uniqueidentifier', nullable: true })
  PrincipalID: string; // FormsHeadID

  @Column({ type: 'nvarchar', length: 400, nullable: true })
  Subject: string; // 評估問題

  @Column({ type: 'nvarchar', length: 2000, nullable: true })
  Method: string; // 處理情形與個案回應

  @Column({ type: 'date', nullable: true })
  ExcuteDate: Date; // 追蹤日期

  @Column({ type: 'smalldatetime', nullable: true })
  CreateDate: Date; // 建立日期

  @Column({ type: 'int', nullable: true })
  Sort: number; // 排序

  @Column({ type: 'uniqueidentifier', nullable: true })
  QID: string; // 問題單 ID

  @Column({ type: 'int', nullable: true })
  MID: number; // 院所 ID

  @Column({ type: 'bit', nullable: true })
  Development: boolean; // 發展歷程

  @Column({ type: 'bit', nullable: true })
  Nutrition: boolean; // 營養

  @Column({ type: 'bit', nullable: true })
  Behavior: boolean; // 行為

  @Column({ type: 'bit', nullable: true })
  ParentChild: boolean; // 親子

  @Column({ type: 'bit', nullable: true })
  Safety: boolean; // 安全

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  DevelopmentTxt: string; // 發展歷程說明

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  NutritionTxt: string; // 營養說明

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  BehaviorTxt: string; // 行為說明

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  ParentChildTxt: string; // 親子說明

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  SafetyTxt: string; // 安全說明

  @Column({ type: 'bit', nullable: true })
  IsDel: boolean;
}