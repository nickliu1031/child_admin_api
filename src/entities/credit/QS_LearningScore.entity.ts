import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('QS_LearningScore')
export class QSLearningScore {
  @PrimaryGeneratedColumn({ name: 'ScoreSNO', type: 'int' })
  ScoreSNO: number;

  @Column({ name: 'PersonID', type: 'varchar', length: 10, nullable: true })
  PersonID: string | null;

  @Column({ name: 'PClassSNO', type: 'int', nullable: true })
  PClassSNO: number | null;

  @Column({ name: 'ELCode', type: 'int', nullable: true })
  ELCode: number | null;

  @Column({ name: 'ELSCode', type: 'int', nullable: true })
  ELSCode: number | null;

  @Column({ name: 'QuizCode', type: 'int', nullable: true })
  QuizCode: number | null;

  @Column({ name: 'QuizName', type: 'nvarchar', length: 50, nullable: true })
  QuizName: string | null;

  @Column({ name: 'Score', type: 'int', nullable: true })
  Score: number | null;

  @Column({ name: 'ExamDate', type: 'datetime', nullable: true })
  ExamDate: Date | null;

  @Column({ name: 'PassScore', type: 'int', nullable: true })
  PassScore: number | null;

  @Column({ name: 'IsPass', type: 'bit', nullable: true })
  IsPass: boolean | null;

  @CreateDateColumn({ name: 'CreateDT', type: 'datetime', nullable: true })
  CreateDT: Date | null;

  @Column({ name: 'CreateUserID', type: 'int', nullable: true })
  CreateUserID: number | null;

  @UpdateDateColumn({ name: 'ModifyDT', type: 'datetime', nullable: true })
  ModifyDT: Date | null;

  @Column({ name: 'ModifyUserID', type: 'int', nullable: true })
  ModifyUserID: number | null;
}