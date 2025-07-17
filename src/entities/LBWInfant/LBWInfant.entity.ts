import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('LBWInfant')
export class LBWInfant {
  @PrimaryColumn({ type: 'nvarchar', length: 50 })
  CaseSno: string;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  CaseStatus: string;

  @Column({ type: 'date', nullable: true })
  CloseDate: Date;

  @Column({ type: 'nvarchar', length: 255, nullable: true })
  CloseNote: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  CaseName: string;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  NBSex: string;

  @Column({ type: 'date', nullable: true })
  NBBirth: Date;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  P3_Pp8: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  M_Name: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  Caregiver_ID_1: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  NBHostID: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  NowHospID: string;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  P3_Track1: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  PhoneName_1: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  Phone_1: string;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  County_H_1: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  Address_H_1: string;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  County_1: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  Address_1: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  P3_Nb2: string;

  @Column({ type: 'float', nullable: true })
  P3_Nb3: number;

  @Column({ type: 'float', nullable: true })
  P3_Nb4: number;

  @Column({ type: 'int', nullable: true })
  P3_Nb7: number;

  @Column({ type: 'date', nullable: true })
  P3_Nb8: Date;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  P3_Nb9: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  P3_Nb10: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  P3_Nb11: string;

  @Column({ type: 'datetime', nullable: true })
  CreateDT: Date;
}