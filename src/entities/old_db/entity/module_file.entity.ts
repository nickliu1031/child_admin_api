import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('Module_File')
export class OldModuleFile {
  @PrimaryGeneratedColumn('uuid')
  ID: string; //Pkey

  @Column({ type: 'uniqueidentifier', nullable: true })
  ItemID?: string; //FormsHeadID

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  FileDescription?: string; //檔案描述

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  FileName?: string; //檔案名稱

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  WebControlID?: string; //識別ID

  @Column({ type: 'float', nullable: true })
  FileSize?: number; //檔案大小

  @Column({ type: 'smalldatetime', nullable: true })
  CreateDate?: Date; //建立日

  @Column({ type: 'tinyint', nullable: true })
  Sort?: number; //網站ID

  @Column({ type: 'uniqueidentifier', nullable: true })
  WebID?: string; //檔案模組
}
