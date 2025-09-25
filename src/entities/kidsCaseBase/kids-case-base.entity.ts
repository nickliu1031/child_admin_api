import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('FormsHead')
export class KidsCaseBase {
  @PrimaryGeneratedColumn('uuid')
  ID: string;

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  Types: string | null;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  Name: string | null;

  @Column({ type: 'smalldatetime', nullable: true })
  BirthDay: Date | null;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  City: string | null;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  Country: string | null;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  ZipCode: string | null;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  Address: string | null;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  ContactName: string | null;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  ContactTel: string | null;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  ContactTel2: string | null;

  @Column({ type: 'nvarchar', length: 300, nullable: true })
  ContactEmail: string | null;

  @Column({ type: 'nvarchar', length: 300, nullable: true })
  ContactDirections: string | null;

  @Column({ type: 'smalldatetime', nullable: true })
  VisitDate: Date | null;

  @Column({ type: 'bit', nullable: true })
  IsOld: boolean | null;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  ScCode: string | null;

  @Column({ type: 'numeric', precision: 10, scale: 0, nullable: true })
  CreateUserID: number | null;

  @Column({ type: 'smalldatetime', nullable: true })
  CreateDate: Date | null;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  CreateUserName: string | null;

  @Column({ type: 'smalldatetime', nullable: true })
  ModifyDate: Date | null;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  ModifyUserName: string | null;

  @Column({ type: 'numeric', precision: 10, scale: 0, nullable: true })
  ModifyUserID: number | null;

  @Column({ type: 'numeric', precision: 10, scale: 0, nullable: true })
  OwnerID: number | null;

  @Column({ type: 'datetime', nullable: true })
  GetCaseDate: Date | null;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  GuardianScCode: string | null;

  @Column({ type: 'nvarchar', length: 5, nullable: true })
  GuardianTypes: string | null;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  GuardianScCode2: string | null;

  @Column({ type: 'nvarchar', length: 5, nullable: true })
  GuardianTypes2: string | null;

  @Column({ type: 'datetime', nullable: true })
  DoctorMatchDate: Date | null;

  @Column({ type: 'int', nullable: true })
  MID: number | null;

  @Column({ type: 'nvarchar', length: 30, nullable: true })
  GuardianOther: string | null;

  @Column({ type: 'nvarchar', length: 30, nullable: true })
  GuardianOther2: string | null;

  @Column({ type: 'nvarchar', length: 5, nullable: true })
  Review: string | null;

  @Column({ type: 'bit', nullable: true })
  ReviewChk1: boolean | null;

  @Column({ type: 'bit', nullable: true })
  ReviewChk2: boolean | null;

  @Column({ type: 'bit', nullable: true })
  ReviewChkOther: boolean | null;

  @Column({ type: 'text', nullable: true })
  ReviewChkOtherText: string | null;

  @Column({ type: 'text', nullable: true })
  ReviewChk2OtherText: string | null;

  @Column({ type: 'float', nullable: true })
  Vaccination: number | null;

  @Column({ type: 'bit', nullable: true })
  IsStoolCardUpload: boolean | null;

  @Column({ type: 'nvarchar', length: 5, nullable: true })
  Year: string | null;

  @Column({ type: 'bit', nullable: true })
  IsNeedOpen: boolean | null;

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  Sex: string | null;

  @Column({ type: 'bit', nullable: true })
  noFatherIdno: boolean | null;

  @Column({ type: 'bit', nullable: true })
  isFDataSource: boolean | null;

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  FDataSource: string | null;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  FatherName: string | null;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  FatherScCode: string | null;

  @Column({ type: 'nvarchar', length: 300, nullable: true })
  FDirections: string | null;

  @Column({ type: 'bit', nullable: true })
  noMotherIdno: boolean | null;

  @Column({ type: 'bit', nullable: true })
  isMDataSource: boolean | null;

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  MDataSource: string | null;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  MotherName: string | null;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  MotherScCode: string | null;

  @Column({ type: 'nvarchar', length: 300, nullable: true })
  MDirections: string | null;

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  MultipleBirths: string | null;

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  Fetus: string | null;

  @Column({ type: 'bit', nullable: true })
  IsFail: boolean | null;

  // @Column({ type: 'bit', nullable: true })
  // IsRepeating: boolean | null; // bit, NULLABLE

  @Column({ type: 'nvarchar', length: 'MAX', nullable: true })
  ErrMsg: string | null;

  @Column({ type: 'uniqueidentifier', nullable: true })
  OldID: string | null;

  @Column({ type: 'uniqueidentifier', nullable: true })
  UserID: string | null;

  @Column({ type: 'bit', nullable: true })
  IsPicked: boolean | null;

  @Column({ type: 'bit', nullable: true })
  IsAccept: boolean | null;

  @Column({ type: 'bit', nullable: true })
  ContactParent: boolean | null;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  ContactParentMemo: string | null;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  CaseMemoForAreaSpec: string | null;

  @Column({ type: 'uniqueidentifier', nullable: true })
  OwnerMedicalInstitution: string | null;

  @Column({ type: 'bit', nullable: true })
  IsAssign: boolean | null;

  @Column({ type: 'numeric', precision: 10, scale: 0, nullable: true })
  HID: number | null;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  TransMedicalInstitutionCode: string | null;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  TransDoctorName: string | null;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  Types_Sub: string | null;

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  TypeSub6Group: string | null;

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  ContactTypes: string | null;

  @Column({ type: 'bit', nullable: true })
  NoId: boolean | null;

  @Column({ type: 'bit', nullable: true })
  IsDel: boolean;

  @Column({ type: 'bit', nullable: true })
  IsTemp: boolean;
}