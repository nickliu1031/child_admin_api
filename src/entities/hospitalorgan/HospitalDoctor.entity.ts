import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('HospitalDoctor')
export class HospitalDoctor {
  @PrimaryGeneratedColumn()
  HospitalDoctorId: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  OrganCode: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  doctorName: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  account: string;

  @Column({ type: 'nvarchar', length: 200, nullable: true })
  oldId: string;
}
