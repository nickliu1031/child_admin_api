import { Entity, Column, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('ApplyJoinContact')
@Unique(['ContacteMail', 'KidsBD', 'Parity']) // 增加唯一約束
export class ApplyJoinContact {
  @Column({ type: 'numeric', precision: 10, scale: 0, primary: true })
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

  @Column({ type: 'varchar', length: 20 })
  KidsHopsCode: string;

  @Column({ type: 'nvarchar', length: 200 })
  KidsHopsName: string;

  @Column({ type: 'datetime2', default: () => 'GETDATE()' })
  CreateDT: Date;

  @Column({ type: 'char', length: 2 })
  ContactStatus: string;

  @Column({ type: 'nvarchar', length: 4000, nullable: true })
  ContactNote: string;

  @Column({ type: 'char', length: 1, nullable: true })
  CloseReason: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  TransferHospsCode: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  TransferHospsName: string;

  @Column({ type: 'datetime2', nullable: true })
  TransferHospsDT: Date;

  @Column({ type: 'char', length: 1, nullable: true })
  ProcessUnit: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  KidsPID: string;

  @Column({ type: 'datetime2', nullable: true })
  ModifyDT: Date;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  ModifyUser: string;

  @Column({ type: 'numeric', precision: 5, scale: 0, nullable: true })
  Parity: number;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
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

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  NationalityOther: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  OldCaseId: string;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  MomIdno: string;

  @Column({ nullable: true })
  case_type_desc: string;
}
