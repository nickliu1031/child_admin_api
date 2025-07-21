import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('DoctorJobRules')
export class DoctorJobRules {
  @PrimaryGeneratedColumn()
  Id: number;

  @Column()
  Type: string;

  @Column()
  Task: string;

  @Column()
  AgeRange: string;

  @Column()
  MinYear: number;

  @Column()
  MinMonth: number;

  @Column()
  MinDay: number;

  @Column()
  MaxYear: number;

  @Column()
  MaxMonth: number;

  @Column()
  MaxDay: number;

  @Column()
  IsEnable: boolean;

  @Column()
  SortOrder: number;

  @Column()
  CreateDT: Date;

  @Column()
  ModifyDT: Date;
}
