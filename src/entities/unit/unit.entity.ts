import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('UNIT')
export class Unit {
  @PrimaryGeneratedColumn('increment')
  unitId: number;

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

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  parentId: number;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  instanceId: number;

  @Column({ type: 'nvarchar', length: 50 })
  name: string;

  @Column({ type: 'nvarchar', length: 20 })
  type: string;

  @Column({ type: 'nvarchar', length: 10 })
  code: string;
}
