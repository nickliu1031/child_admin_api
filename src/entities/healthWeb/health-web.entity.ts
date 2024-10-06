import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('HEALTH_WEB')
export class HealthWeb {
  @PrimaryGeneratedColumn('increment')
  healthWebId: number;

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

  @Column({ type: 'numeric', precision: 5, scale: 0 })
  seq: number;

  @Column({ type: 'nvarchar', length: 20 })
  classCode: string;

  @Column({ type: 'nvarchar', length: 20 })
  className: string;

  @Column({ type: 'nvarchar', length: 'max' })
  url: string;

  @Column({ type: 'nvarchar', length: 1 })
  isShow: string;
}
