import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('ChildCareRecords')
export class ChildCareRecords {
  @PrimaryColumn({ type: 'uniqueidentifier' })
  ID: string; // PK

  @Column({ type: 'uniqueidentifier', nullable: true })
  FormsHeadID: string; // 個案ID

  @Column({ type: 'numeric', precision: 10, scale: 0, nullable: true })
  OwnerID: number; // 擁有者ID

  @Column({ type: 'int', nullable: true })
  MID: number; // 機構ID

  @Column({ type: 'datetime', nullable: true })
  ManagementDate: Date; // 管理日期

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  ManagementMethod: string; // 管理方式(1門診2電話3簡訊4多媒體0其他)

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  OtherDescription: string; // 其他說明

  @Column({ type: 'nvarchar', length: 1000, nullable: true })
  Remarks: string; // 備註文字

  @Column({ type: 'numeric', precision: 10, scale: 0, nullable: true })
  CreateUserID: number; // 擁有者ID

  @Column({ type: 'smalldatetime', nullable: true })
  CreateDate: Date; // 創建日期

  @Column({ type: 'numeric', precision: 10, scale: 0, nullable: true })
  ModifyUserID: number; // 擁有者ID

  @Column({ type: 'smalldatetime', nullable: true })
  ModifyDate: Date; // 修改日期

  @Column({ type: 'bit', nullable: true })
  IsDel: boolean;
}