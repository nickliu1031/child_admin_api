import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('HospitalCaseManager')
export class HospitalCaseManager {
  @PrimaryGeneratedColumn({ type: 'numeric' })
  CaseManagerId: number;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  OrganCode: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  CaseManagername: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  Account: string;
}
