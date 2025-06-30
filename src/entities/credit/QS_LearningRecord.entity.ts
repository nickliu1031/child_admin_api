import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('QS_LearningRecord')
export class QSLearningRecord {
  @PrimaryGeneratedColumn({ name: 'LearnSNO', type: 'int' })
  LearnSNO: number;

  @Column({ name: 'PersonID', type: 'varchar', length: 10, nullable: true })
  PersonID: string | null;

  @Column({ name: 'CourseSNO', type: 'int', nullable: true })
  CourseSNO: number | null;

  @Column({ name: 'ELSCode', type: 'int', nullable: true })
  ELSCode: number | null;

  @Column({ name: 'ELSPart', type: 'int', nullable: true })
  ELSPart: number | null;

  @Column({ name: 'FinishedDate', type: 'datetime', nullable: true })
  FinishedDate: Date | null;

  @CreateDateColumn({ name: 'CreateDT', type: 'datetime', nullable: true })
  CreateDT: Date | null;

  @Column({ name: 'CreateUserID', type: 'int', nullable: true })
  CreateUserID: number | null;

  @UpdateDateColumn({ name: 'ModifyDT', type: 'datetime', nullable: true })
  ModifyDT: Date | null;

  @Column({ name: 'ModifyUserID', type: 'int', nullable: true })
  ModifyUserID: number | null;
}