import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('NAVBAR_CONTENT')
export class NavbarContent {
  @PrimaryGeneratedColumn('increment')
  navbarContentId: number;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  version: number;

  @Column({ type: 'nvarchar', length: 50 })
  createdBy: string;

  @Column({ type: 'datetime' })
  dateCreated: Date;

  @Column({ type: 'nvarchar', length: 50 })
  lastUpdatedBy: string;

  @Column({ type: 'datetime' })
  lastUpdated: Date;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  navbarId: number;

  @Column({ type: 'nvarchar', length: 'max' })
  url: string;

  @Column({ type: 'nvarchar', length: 'max' })
  content: string;

  @Column({ type: 'nvarchar', length: 20 })
  relatedTable: string;
}
