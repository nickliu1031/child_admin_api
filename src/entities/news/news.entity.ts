import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('NEWS')
export class News {
  @PrimaryGeneratedColumn('increment')
  newsId: number;

  @Column({ type: 'numeric', precision: 5, scale: 0 })
  version: number;

  @Column({ type: 'nvarchar', length: 50 })
  createdBy: string;

  @Column({ type: 'datetime' })
  dateCreated: Date;

  @Column({ type: 'nvarchar', length: 50 })
  lastUpdatedBy: string;

  @Column({ type: 'datetime' })
  lastUpdated: Date;

  @Column({ type: 'nvarchar', length: 20 })
  title: string;

  @Column({ type: 'nvarchar', length: 'max' })
  content: string;

  @Column({ type: 'datetime' })
  stDt: Date;

  @Column({ type: 'datetime' })
  edDt: Date;

  @Column({ type: 'nvarchar', length: 20 })
  classCode: string;

  @Column({ type: 'varchar', length: 1 })
  isTop: string;

  @Column({ type: 'varchar', length: 1 })
  isShow: string;
}
