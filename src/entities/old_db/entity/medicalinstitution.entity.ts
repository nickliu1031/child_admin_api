import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('MedicalInstitution')
export class MedicalInstitution {
  @PrimaryGeneratedColumn('uuid')
  id: string; // uniqueidentifier, NOT NULL

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  code: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  title: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  tel: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  city: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  country: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  zipCode: string | null; // nvarchar(10), NULLABLE

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  address: string | null; // nvarchar(200), NULLABLE

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  contactName: string | null; // nvarchar(20), NULLABLE

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  contactJobTitle: string | null; // nvarchar(20), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  contactTel: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 300, nullable: true })
  contactEmail: string | null; // nvarchar(300), NULLABLE

  @Column({ type: 'text', nullable: true })
  contactOther: string | null; // text, NULLABLE

  @Column({ type: 'bit', nullable: true })
  status: boolean | null; // bit, NULLABLE

  @Column({ type: 'smalldatetime', nullable: true })
  createDate: Date | null; // smalldatetime, NULLABLE

  @Column({ type: 'nvarchar', length: 300, nullable: true })
  contactDoctorMail: string | null; // nvarchar(300), NULLABLE

  @Column({ type: 'uniqueidentifier', nullable: true })
  parentID: string | null; // uniqueidentifier, NULLABLE

  @Column({ type: 'bit', nullable: true })
  isMedicalInstitutionTel: boolean | null; // bit, NULLABLE

  @Column({ type: 'bit', nullable: true })
  isMedicalInstitutionMail: boolean | null; // bit, NULLABLE

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  contactDoctorName: string | null; // nvarchar(20), NULLABLE

  @Column({ type: 'bit', nullable: true })
  isOther: boolean | null; // bit, NULLABLE

  @Column({ type: 'bit', nullable: true })
  isDoctorMail: boolean | null; // bit, NULLABLE

  @Column({ type: 'tinyint', nullable: true })
  preProcess: number | null; // tinyint, NULLABLE

  @Column({ type: 'tinyint', nullable: true })
  preCancel: number | null; // tinyint, NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  picName: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  picJobTitle: string | null; // nvarchar(50), NULLABLE

  @Column({ type: 'varchar', length: 2, nullable: false })
  medicalInstitutionLevel: string; // varchar(2), NOT NULL

  @Column({ type: 'varchar', length: 10, nullable: true })
  passExpiryStartDate: string | null; // varchar(10), NULLABLE

  @Column({ type: 'varchar', length: 10, nullable: true })
  passExpiryEndDate: string | null; // varchar(10), NULLABLE
}
