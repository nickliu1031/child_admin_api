import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('QuestionMatch')
export class OldQuestionMatch {
  @PrimaryGeneratedColumn('uuid')
  ID: string; // Pkey

  @Column({ type: 'uniqueidentifier', nullable: true })
  UserID?: string; // 使用者 ID

  @Column({ type: 'uniqueidentifier', nullable: true })
  QID?: string; // 問卷 ID

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  Answer?: string; // 答案

  @Column({ type: 'smalldatetime', nullable: true })
  CreateDate?: Date; // 建立日期

  @Column({ type: 'bit', nullable: true })
  IsLock?: boolean; // 是否鎖定

  @Column({ type: 'smalldatetime', nullable: true })
  VisitDate?: Date; // 訪視日期

  @Column({ type: 'tinyint', nullable: true })
  QTypes?: number; // 問卷類型

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  NotApplicableText?: string; // 不適用文字

  @Column({ type: 'tinyint', nullable: true })
  Distance?: number; // 距離分類

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  DistanceMemo?: string; // 距離備註
}
