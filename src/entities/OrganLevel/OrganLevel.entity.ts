import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('OrganLevel')
export class OrganLevel {
  @PrimaryGeneratedColumn('uuid')
  Sno: string;

  @Column({ type: 'varchar', length: 2, nullable: false })
  LevelCode: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  LevelName: string;

  @Column({ type: 'bit', nullable: false })
  IsEnabled: boolean;

  @Column({ type: 'datetime2', nullable: true })
  CreateDT: Date;

  @Column({ type: 'datetime2', nullable: true })
  ModifyDT: Date;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  ModifyUser: string;
}
