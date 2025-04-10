import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('HospitalDoctor')
export class HospitalDoctor {
  @PrimaryGeneratedColumn('uuid')
  HospitalDoctorId: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  organCode: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  doctorName: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  account: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  oldId: string;

  @Column({ type: 'nvarchar', length: 2, nullable: true })
  type: string;

  @Column({ type: 'nvarchar', length: 255, nullable: true })
  Specialty: string;

  @Column({ type: 'nvarchar', length: 255, nullable: true })
  OtherSpecialty: string;

  @Column({ type: 'nvarchar', length: 255, nullable: true })
  SubSpecialty: string;
}
