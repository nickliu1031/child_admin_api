import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('FormsHead')
export class FormsHead {
  @PrimaryGeneratedColumn('uuid')
  ID: string; // uniqueidentifier, NOT NULL

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  Types: string | null; // nvarchar(2), NULLABLE

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  Name: string | null; // nvarchar(100), NULLABLE

  @Column({ type: 'smalldatetime', nullable: true })
  BirthDay: Date | null; // smalldatetime, NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  City: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  Country: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  ZipCode: string | null; // nvarchar(20), NULLABLE

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  Address: string | null; // nvarchar(200), NULLABLE

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  ContactName: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  ContactTel: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  ContactTel2: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 300, nullable: true })
  ContactEmail: string | null; // nvarchar(300), NULLABLE

  @Column({ type: 'nvarchar', length: 300, nullable: true })
  ContactDirections: string | null; // nvarchar(300), NULLABLE

  @Column({ type: 'smalldatetime', nullable: true })
  VisitDate: Date | null; // smalldatetime, NULLABLE

  @Column({ type: 'bit', nullable: true })
  IsOld: boolean | null; // bit, NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  ScCode: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'uniqueidentifier', nullable: true })
  CreateUserID: string | null; // uniqueidentifier, NULLABLE

  @Column({ type: 'smalldatetime', nullable: true })
  CreateDate: Date | null; // smalldatetime, NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  CreateUserName: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'smalldatetime', nullable: true })
  ModifyDate: Date | null; // smalldatetime, NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  ModifyUserName: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'uniqueidentifier', nullable: true })
  ModifyUserID: string | null; // uniqueidentifier, NULLABLE

  @Column({ type: 'uniqueidentifier', nullable: true })
  OwnerID: string | null; // uniqueidentifier, NULLABLE

  @Column({ type: 'datetime', nullable: true })
  GetCaseDate: Date | null; // datetime, NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  GuardianScCode: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 5, nullable: true })
  GuardianTypes: string | null; // nvarchar(5), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  GuardianScCode2: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 5, nullable: true })
  GuardianTypes2: string | null; // nvarchar(5), NULLABLE

  @Column({ type: 'datetime', nullable: true })
  DoctorMatchDate: Date | null; // datetime, NULLABLE

  @Column({ type: 'uniqueidentifier', nullable: true })
  MID: string | null; // uniqueidentifier, NULLABLE

  @Column({ type: 'nvarchar', length: 30, nullable: true })
  GuardianOther: string | null; // nvarchar(30), NULLABLE

  @Column({ type: 'nvarchar', length: 30, nullable: true })
  GuardianOther2: string | null; // nvarchar(30), NULLABLE

  @Column({ type: 'nvarchar', length: 5, nullable: true })
  Review: string | null; // bit, NULLABLE

  @Column({ type: 'bit', nullable: true })
  ReviewChk1: boolean | null; // bit, NULLABLE

  @Column({ type: 'bit', nullable: true })
  ReviewChk2: boolean | null; // bit, NULLABLE

  @Column({ type: 'text', nullable: true })
  ReviewChkOtherText: string | null; // text, NULLABLE

  @Column({ type: 'text', nullable: true })
  ReviewChk2OtherText: string | null; // text, NULLABLE

  @Column({ type: 'float', nullable: true })
  Vaccination: number | null; // float, NULLABLE

  @Column({ type: 'bit', nullable: true })
  IsStoolCardUpload: boolean | null; // bit, NULLABLE

  @Column({ type: 'nvarchar', length: 5, nullable: true })
  Year: string | null; // nvarchar(5), NULLABLE

  @Column({ type: 'bit', nullable: true })
  IsNeedOpen: boolean | null; // bit, NULLABLE

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  Sex: string | null; // nvarchar(2), NULLABLE

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  FDataSource: string | null; // nvarchar(2), NULLABLE

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  FatherName: string | null; // nvarchar(100), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  FatherScCode: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 300, nullable: true })
  FDirections: string | null; // nvarchar(300), NULLABLE

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  MDataSource: string | null; // nvarchar(2), NULLABLE

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  MotherName: string | null; // nvarchar(100), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  MotherScCode: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 300, nullable: true })
  MDirections: string | null; // nvarchar(300), NULLABLE

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  MultipleBirths: string | null; // nvarchar(2), NULLABLE

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  Fetus: string | null; // nvarchar(2), NULLABLE

  @Column({ type: 'bit', nullable: true })
  IsFail: boolean | null; // bit, NULLABLE

  // @Column({ type: 'bit', nullable: true })
  // IsRepeating: boolean | null; // bit, NULLABLE

  @Column({ type: 'nvarchar', length: -1, nullable: true })
  ErrMsg: string | null; // nvarchar(MAX), NULLABLE

  @Column({ type: 'uniqueidentifier', nullable: true })
  OldID: string | null; // uniqueidentifier, NULLABLE

  @Column({ type: 'uniqueidentifier', nullable: true })
  UserID: string | null; // uniqueidentifier, NULLABLE

  @Column({ type: 'bit', nullable: true })
  IsPicked: boolean | null; // bit, NULLABLE

  @Column({ type: 'bit', nullable: true })
  IsAccept: boolean | null; // bit, NULLABLE

  @Column({ type: 'bit', nullable: true })
  ContactParent: boolean | null; // bit, NULLABLE

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  ContactParentMemo: string | null; // nvarchar(100), NULLABLE

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  CaseMemoForAreaSpec: string | null; // nvarchar(100), NULLABLE

  @Column({ type: 'uniqueidentifier', nullable: true })
  OwnerMedicalInstitution: string | null; // uniqueidentifier, NULLABLE

  @Column({ type: 'bit', nullable: true })
  IsAssign: boolean | null; // bit, NULLABLE

  @Column({ type: 'numeric', nullable: true })
  HID: number | null; // numeric, NULLABLE

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  TransMedicalInstitutionCode: string | null; // nvarchar(10), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  TransDoctorName: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  Types_Sub: string | null; // nvarchar(20), NULLABLE

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  TypeSub6Group: string | null; // nvarchar(2), NULLABLE

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  contactTypes: string | null; // nvarchar(2), NULLABLE

  @Column({ type: 'bit', nullable: true })
  NoId: boolean | null; // nvarchar(2), NULLABLE
}
