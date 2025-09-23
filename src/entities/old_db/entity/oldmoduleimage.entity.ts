import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('Module_Image')
export class OldModuleImage {
  @PrimaryGeneratedColumn('uuid')
  ID: string; // Pkey

  @Column({ type: 'uniqueidentifier', nullable: true })
  ItemID?: string; // 細項ID

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  ImageDescription?: string; // 圖片描述

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  ImageName?: string; // 圖片名稱

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  ImageSummary?: string; // 圖片摘要

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  LinkURL?: string; // 圖片連結

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  WebControlID?: string; // 識別ID

  @Column({ type: 'smalldatetime', nullable: true })
  CreateDate?: Date; // 建立日期

  @Column({ type: 'tinyint', nullable: true })
  Sort?: number; // 排序
}
