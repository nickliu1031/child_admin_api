import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('QS_CourseELearningSection')
export class QSCourseELearningSection {
  @PrimaryGeneratedColumn({ name: 'CESSNO', type: 'int' })
  CESSNO: number;

  @Column({ name: 'ELCode', type: 'int', nullable: true })
  ELCode: number | null;

  @Column({ name: 'ELSCode', type: 'int', nullable: true })
  ELSCode: number | null;

  @Column({ name: 'ELSName', type: 'nvarchar', length: 50, nullable: true })
  ELSName: string | null;

  @Column({ name: 'ELSURL', type: 'nvarchar', length: 200, nullable: true })
  ELSURL: string | null;

  @Column({ name: 'ELSPart', type: 'int', nullable: true })
  ELSPart: number | null;

  @Column({ name: 'IsEnable', type: 'bit', nullable: true })
  IsEnable: boolean | null;

  @CreateDateColumn({ name: 'CreateDT', type: 'datetime' })
  CreateDT: Date;

  @Column({ name: 'CreateUserID', type: 'int', nullable: true })
  CreateUserID: number | null;

  @UpdateDateColumn({ name: 'ModifyDT', type: 'datetime', nullable: true })
  ModifyDT: Date | null;

  @Column({ name: 'ModifyUserID', type: 'int', nullable: true })
  ModifyUserID: number | null;

  @Column({ name: 'QuizzeURL', type: 'nvarchar', length: 200, nullable: true })
  QuizzeURL: string | null;

  @Column({ name: 'FeedbackURL', type: 'nvarchar', length: 200, nullable: true })
  FeedbackURL: string | null;

  @Column({ name: 'PdfURL', type: 'nvarchar', length: 200, nullable: true })
  PdfURL: string | null;

  @Column({ name: 'ToolkitsURL', type: 'nvarchar', length: 200, nullable: true })
  ToolkitsURL: string | null;

  @Column({ name: 'Viewstatus', type: 'bit', nullable: true })
  Viewstatus: boolean | null;

  @Column({ name: 'Sort', type: 'smallint', nullable: true })
  Sort: number | null;

  @Column({ name: 'Quiz', type: 'bit' })
  Quiz: boolean;
}