import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('Module_File')
export class ModuleFile {
  @PrimaryGeneratedColumn('uuid')
  ID: string;

  @Column('uuid', { nullable: true })
  ItemID: string | null;

  @Column('nvarchar', { length: 400, nullable: true })
  FileDescription: string | null;

  @Column('nvarchar', { length: 200, nullable: true })
  FileName: string | null;

  @Column('nvarchar', { length: 100, nullable: true })
  WebControlID: string | null;

  @Column('float', { nullable: true })
  FileSize: number | null;

  @CreateDateColumn({ type: 'smalldatetime', nullable: true })
  CreateDate: Date | null;

  @Column('tinyint', { nullable: true })
  Sort: number | null;

  @Column('uuid', { nullable: true })
  WebID: string | null;
}