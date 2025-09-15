import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('QuestionMatch')
export class QuestionMatch {
  @PrimaryColumn({ type: 'uniqueidentifier' })
  ID: string; // 主鍵

  @Column({ type: 'uniqueidentifier', nullable: true })
  UserID: string; // FormsHead ID

  @Column({ type: 'uniqueidentifier', nullable: true })
  QID: string; // 問卷 ID

  @Column({ type: 'text', nullable: true })
  Answer: string; // 答案

  @Column({ type: 'smalldatetime', nullable: true })
  CreateDate: Date; // 建立日期

  @Column({ type: 'bit', nullable: true })
  IsLock: boolean; // 是否鎖定

  @Column({ type: 'smalldatetime', nullable: true })
  VisitDate: Date; // 訪視日期

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  QTypes: string; // 問卷類型

  @Column({ type: 'nvarchar', length: 2000, nullable: true })
  NotApplicableText: string; // 不適用的題項說明

  @Column({ type: 'nvarchar', length: 4, nullable: true })
  Distance: string; // 距離

  @Column({ type: 'nvarchar', length: 600, nullable: true })
  DistanceMemo: string; // 距離備註

  @Column({ type: 'bit', nullable: true })
  IsDel: boolean;
}