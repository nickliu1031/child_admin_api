import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('PGROUP')
export class PGroup {
  @PrimaryGeneratedColumn('increment')
  pgroupId: number;

  @Column({ type: 'numeric', precision: 5, scale: 0 })
  version: number;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  createdBy: number;

  @Column({ type: 'datetime' })
  dateCreated: Date;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  lastUpdatedBy: number;

  @Column({ type: 'datetime' })
  lastUpdated: Date;

  @Column({ type: 'nvarchar', length: 255 })
  name: string;

  @Column({ type: 'nvarchar', length: 255 })
  code: string;

  @Column({ type: 'integer' })
  seq: number;

  @Column({ type: 'bit' })
  isShow: boolean;
}
