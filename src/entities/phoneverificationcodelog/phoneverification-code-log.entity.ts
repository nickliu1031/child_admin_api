import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('PhoneVerificationCodeLog')
export class PhoneVerificationCodeLog {
  @PrimaryGeneratedColumn('uuid')
  Sno: string;

  @Column({ type: 'nvarchar', length: 20 })
  PhoneNumber: string;

  @Column({ type: 'nvarchar', length: 10 })
  VerificationCode: string;

  @Column({ type: 'datetime' })
  CreatedAt: Date;

  @Column({ type: 'bit', default: 1 })
  IsValid: boolean;
}