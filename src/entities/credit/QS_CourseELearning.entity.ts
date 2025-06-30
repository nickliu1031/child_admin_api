import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('QS_CourseELearning')
export class QSCourseELearning {
  @PrimaryGeneratedColumn({ name: 'CESNO', type: 'int' })
  CESNO: number;

  @Column({ name: 'PClassSNO', type: 'int', nullable: true })
  PClassSNO: number | null;

  @Column({ name: 'ELCode', type: 'int', nullable: true })
  ELCode: number | null;

  @Column({ name: 'ELName', type: 'nvarchar', length: 50, nullable: true })
  ELName: string | null;

  @Column({ name: 'ELURL', type: 'nvarchar', length: 200, nullable: true })
  ELURL: string | null;

  @Column({ name: 'QuizCount', type: 'int', nullable: true })
  QuizCount: number | null;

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
}