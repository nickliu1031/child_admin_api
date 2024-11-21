import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('QADATA')
@Entity({ name: 'QADATA' })
export class QAData {
  @PrimaryGeneratedColumn('increment')
  QA_ID: number;

  @Column({ type: 'numeric', precision: 5, scale: 0 })
  VERSION: number;

  @Column({ type: 'nvarchar', length: 50 })
  CREATED_BY: string;

  @Column({ type: 'datetime' })
  DATE_CREATED: Date;

  @Column({ type: 'nvarchar', length: 50 })
  LAST_UPDATED_BY: string;

  @Column({ type: 'datetime' })
  LAST_UPDATED: Date;

  @Column({ type: 'nvarchar', length: 20 })
  TITLE: string;

  @Column({ type: 'nvarchar', length: 'max' })
  CONTENT: string;

  @Column({ type: 'datetime' })
  ST_DT: Date;

  @Column({ type: 'datetime' })
  ED_DT: Date;

  @Column({ type: 'nvarchar', length: 20 })
  CLASS_CODE: string;

  @Column({ type: 'varchar', length: 1 })
  ISTOP: string;

  @Column({ type: 'varchar', length: 1 })
  ISSHOW: string;

}
