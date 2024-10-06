import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('NAVBAR')
export class Navbar {
  @PrimaryGeneratedColumn('increment')
  navbarId: number;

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
  name: string;

  @Column({ type: 'nvarchar', length: 20 })
  type: string;

  @Column({ type: 'numeric', precision: 1, scale: 0 })
  seq: number;

  @Column({ type: 'numeric', precision: 12, scale: 0 })
  parentId: number;

  @Column({ type: 'nvarchar', length: 1 })
  isShow: string;
}
