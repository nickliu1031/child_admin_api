import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('ChildCareRecords')
export class OldChildCareRecords {
  @PrimaryGeneratedColumn('uuid')
  ID: string; // Pkey

  @Column({ type: 'uniqueidentifier', nullable: true })
  FormsHeadID?: string; // 表單主表 ID

  @Column({ type: 'uniqueidentifier', nullable: true })
  OwnerID?: string; // 個案 ID

  @Column({ type: 'uniqueidentifier', nullable: true })
  MID?: string; // 模組 ID

  @Column({ type: 'smalldatetime', nullable: true })
  ManagementDate?: Date; // 管理日期

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  ManagementMethod?: string; // 管理方式

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  OtherDescription?: string; // 其他描述

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  Remarks?: string; // 備註

  @Column({ type: 'uniqueidentifier', nullable: true })
  CreateUserID?: string; // 建立者 ID

  @Column({ type: 'smalldatetime', nullable: true })
  CreateDate?: Date; // 建立日期

  @Column({ type: 'uniqueidentifier', nullable: true })
  ModifyUserID?: string; // 修改者 ID

  @Column({ type: 'smalldatetime', nullable: true })
  ModifyDate?: Date; // 修改日期
}
