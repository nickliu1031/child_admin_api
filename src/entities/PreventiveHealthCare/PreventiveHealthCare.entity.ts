import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('PreventiveHealthCare')
export class PreventiveHealthCare {
  @PrimaryColumn({ type: 'uniqueidentifier' })
  ID: string; // 主鍵

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  Title: string; // 標題

  @Column({ type: 'text', nullable: true })
  Question: string; // 問題

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  StartY: string; // 起始年

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  StartM: string; // 起始月

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  StartD: string; // 起始日

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  EndY: string; // 結束年

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  EndM: string; // 結束月

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  EndD: string; // 結束日

  @Column({ type: 'datetime', nullable: true })
  CreateDate: Date; // 建立日期

  @Column({ type: 'datetime', nullable: true })
  ModifyDate: Date; // 修改日期

  @Column({ type: 'uniqueidentifier', nullable: true })
  YID: string; // YID

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  ICCode: string; // 身分證字號
}