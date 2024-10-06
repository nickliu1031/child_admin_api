import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('PROGRAM')
export class Program {
  @PrimaryGeneratedColumn('increment')
  programId: number;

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
  pgroupId: number;

  @Column({ type: 'integer' })
  seq: number;

  @Column({ type: 'nvarchar', length: 255 })
  href: string;

  @Column({ type: 'nvarchar', length: 255 })
  name: string;

  @Column({ type: 'bit' })
  isShow: boolean;
}
