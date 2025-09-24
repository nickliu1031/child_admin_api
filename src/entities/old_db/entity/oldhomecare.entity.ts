import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('HomeCare')
export class OldHomeCare {
  @PrimaryGeneratedColumn('uuid')
  ID: string; // Pkey

  @Column({ type: 'uniqueidentifier', nullable: true })
  PrincipalID?: string; // 個案ID (推測)

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  Subject?: string; // 主題

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  Method?: string; // 方法

  @Column({ type: 'smalldatetime', nullable: true })
  ExcuteDate?: Date; // 執行日期

  @Column({ type: 'smalldatetime', nullable: true })
  CreateDate?: Date; // 建立日期

  @Column({ type: 'int', nullable: true })
  Sort?: number; // 排序

  @Column({ type: 'uniqueidentifier', nullable: true })
  QID?: string; // 問卷ID

  @Column({ type: 'uniqueidentifier', nullable: true })
  MID?: string; // 模組ID

  @Column({ type: 'bit', nullable: true })
  Development?: number; // 發展

  @Column({ type: 'bit', nullable: true })
  Nutrition?: number; // 營養

  @Column({ type: 'bit', nullable: true })
  Behavior?: number; // 行為

  @Column({ type: 'bit', nullable: true })
  ParentChild?: number; // 親子關係

  @Column({ type: 'bit', nullable: true })
  Safety?: number; // 安全

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  DevelopmentTxt?: string; // 發展備註

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  NutritionTxt?: string; // 營養備註

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  BehaviorTxt?: string; // 行為備註

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  ParentChildTxt?: string; // 親子備註

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  SafetyTxt?: string; // 安全備註
}
