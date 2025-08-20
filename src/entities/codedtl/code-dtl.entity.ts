import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('CODE_DTL')
export class CodeDtl {
  @PrimaryColumn({ name: 'CODE_ID', type: 'nvarchar', length: 50 })
  codeId: string;

  @PrimaryColumn({ name: 'CODE_NO', type: 'nvarchar', length: 50 })
  codeNo: string;

  @Column({ name: 'CODE_DTL_DESC', type: 'nvarchar', length: 200 })
  codeDtlDesc: string;

  @Column({ name: 'CODE_VALUE', type: 'nvarchar', length: 1024 })
  codeValue: string;

  @Column({ type: 'int', nullable: false })
  ORDER_BY: number;

  @Column({ name: 'CREATED_BY', type: 'numeric', precision: 10, scale: 0 })
  createdBy: number;

  @Column({
    name: 'DATE_CREATED',
    type: 'datetime',
    default: () => 'getdate()',
  })
  dateCreated: Date;

  @Column({ name: 'LAST_UPDATED_BY', type: 'numeric', precision: 10, scale: 0 })
  lastUpdatedBy: number;

  @Column({
    name: 'LAST_UPDATED',
    type: 'datetime',
    default: () => 'getdate()',
  })
  lastUpdated: Date;
}
