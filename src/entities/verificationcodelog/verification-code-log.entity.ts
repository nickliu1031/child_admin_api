
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('VerificationCodeLog')
export class VerificationCodeLog {
  @PrimaryGeneratedColumn('uuid')
  Sno: string;

  @Column({ type: 'nvarchar', length: 200 })
  Email: string;

  @Column({ type: 'nvarchar', length: 10 })
  VerificationCode: string;

  @Column({ type: 'datetime' })
  CreatedAt: Date;

  @Column({ type: 'bit', default: 1 })
  IsValid: boolean;
}
