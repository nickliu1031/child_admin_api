import { Entity, Column, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('ApplyJoinContact')
@Unique(['ContacteMail', 'KidsBD', 'parity']) // 增加唯一約束
export class ApplyJoinContact {
  @PrimaryGeneratedColumn({ type: 'numeric' })
  Sno: number;

  @Column({ type: 'nvarchar', length: 400 })
  ContactName: string;

  @Column({ type: 'nvarchar', length: 100 })
  ContactTel: string;

  @Column({ type: 'nvarchar', length: 200 })
  ContacteMail: string;

  @Column({ type: 'varchar', length: 14 })
  ContacCaseNO: string;

  @Column({ type: 'varchar', length: 6 })
  CaseVerifyCode: string;

  @Column({ type: 'date' })
  KidsBD: Date;

  @Column({ type: 'varchar', length: 10 })
  LivingCityCode: string;

  @Column({ type: 'varchar', length: 10 })
  LivingAreaCode: string;

  @Column({ type: 'datetime2', precision: 7 })
  CreateDT: Date;

  @Column({ type: 'char', length: 2 })
  ContactStatus: string;

  @Column({ type: 'char', length: 1, nullable: true })
  CloseReason: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  TransferHospsCode: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  TransferHospsName: string;

  @Column({ type: 'datetime2', precision: 7, nullable: true })
  TransferHospsDT: Date;

  @Column({ type: 'char', length: 1, nullable: true })
  ProcessUnit: string;

  @Column({ type: 'datetime2', precision: 7, nullable: true })
  ModifyDT: Date;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  ModifyUser: string;

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  Relation: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  RelationOther: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  ChildName: string;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  ChildIdno: string;

  @Column({ type: 'nvarchar', length: 1, nullable: true })
  ChildSex: string;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  LivingAdressZip: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  LivingAdress: string;

  @Column({ type: 'nvarchar', length: 1, nullable: true })
  Nationality: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  NationalityOther: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  OldCaseId: string;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  MomIdno: string;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  ContactIdno: string;

  @Column({ type: 'datetime2', precision: 7, nullable: true })
  ChildBrDt: Date;

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  caseType: string;

  @Column({ type: 'nchar', length: 10, nullable: true })
  parity: string;

  @Column({ type: 'numeric', precision: 2, scale: 0, nullable: true })
  parity_num: number;

  @Column({ type: 'bit', nullable: true })
  isborn: boolean;

  @Column({ type: 'bit', nullable: true })
  kid_no_census: boolean;

  @Column({ type: 'nchar', length: 10, nullable: true })
  RegCityCode: string;

  @Column({ type: 'nchar', length: 10, nullable: true })
  RegAreaCode: string;

  @Column({ type: 'nchar', length: 100, nullable: true })
  RegAddress: string;

  @Column({ type: 'char', length: 1, default: '1' })
  IsActive: string; // '1' = 啟用, '0' = 停用
}
