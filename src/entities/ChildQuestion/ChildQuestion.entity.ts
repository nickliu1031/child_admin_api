import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('ChildQuestion')
export class ChildQuestion {
  @PrimaryColumn({ type: 'uniqueidentifier' })
  ID: string; // 主鍵

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  Title: string; // 問卷名稱

  @Column({ type: 'text', nullable: true })
  Question: string; // 問題欄位

  @Column({ type: 'smalldatetime', nullable: true })
  CreateDate: Date; // 建立時間

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  Types: string; // 訪視表代碼

  @Column({ type: 'smalldatetime', nullable: true })
  ModifyDate: Date; // 修改時間

  @Column({ type: 'bit', nullable: true })
  IsLock: boolean; // 是否鎖定

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  StartY: string; // 開始年

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  StartM: string; // 開始月

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  StartD: string; // 開始日期

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  EndY: string; // 結束年

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  EndM: string; // 結束月

  @Column({ type: 'nchar', length: 20, nullable: true })
  EndD: string; // 結束日期
}