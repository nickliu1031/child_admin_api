import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('HospitalOrgan')
export class HospitalOrgan {
  @PrimaryGeneratedColumn()
  OrganSno: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  OrganCode: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  OrganCode2: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  OrganName: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  OrganShortName: string;

  @Column({ type: 'varchar', length: 2, nullable: true })
  OrganLevel: string;

  @Column({ type: 'varchar', length: 2, nullable: true })
  OrganRole: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  OrganTel: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  OrganCityCode: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  OrganAreaCode: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  ZipCode: string;

  @Column({ type: 'nvarchar', length: 400, nullable: true })
  OrganAddress: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  ContactName: string;

  @Column({ type: 'nvarchar', length: 600, nullable: true })
  ContactEmail: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  ContactJobTitle: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  OrganContactTel: string;

  @Column({ type: 'nvarchar', length: 600, nullable: true })
  OrganContactEmail: string;

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  OrganContactOther: string;

  @Column({ type: 'char', length: 1, nullable: true })
  OrganStatus: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  ContactDoctorMail: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  ParentID: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  IsMedicalInstitutionTel: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  IsMedicalInstitutionMail: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  ContactDoctorName: string;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  IsOther: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  IsDoctorMail: string;

  @Column({ type: 'char', length: 1, nullable: true })
  PreProcess: string;

  @Column({ type: 'char', length: 1, nullable: true })
  PreCancel: string;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  OwnerPID: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  OwnerPName: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  OwnerPJobTitle: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  OwnerPMail: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  OwnerCertificateCode: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  OwnerCertificateID: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  OwnerCertificateNo: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  OpenApprID: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  OpenApprNo: string;

  @Column({ type: 'date', nullable: true })
  OpenApprDT: Date;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  OpenLicID: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  OpenLicNo: string;

  @Column({ type: 'date', nullable: true })
  OpenLicDT: Date;

  @Column({ type: 'varchar', length: 100, nullable: true })
  MulaseFlag: string;

  @Column({ type: 'date', nullable: true })
  QualStartDate: Date;

  @Column({ type: 'date', nullable: true })
  QualEndDate: Date;

  @Column({ type: 'datetime2', nullable: true })
  CreateDT: Date;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  CreateUser: string;

  @Column({ type: 'datetime2', nullable: true })
  ModifyDT: Date;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  ModifyUser: string;

  @Column({ type: 'nvarchar', length: 500, nullable: true })
  WebsiteLink: string;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  HospType: string;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  OwnershipCode: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  UserName: string;
}
