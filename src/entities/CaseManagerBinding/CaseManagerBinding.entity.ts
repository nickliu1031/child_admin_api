import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('CaseManagerBinding')
export class CaseManagerBinding {
  @PrimaryGeneratedColumn({ type: 'numeric'})
  BindingId: number;

  @Column({ type: 'uniqueidentifier' })
  DoctorId: string;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  CaseManagerId: number;

  @Column({ type: 'char', length: 1 })
  IsActive: string;

  @Column({ type: 'datetime', nullable: true })
  BindingDT: Date | null;

  @Column({ type: 'datetime', nullable: true })
  UnbindingDT: Date | null;
}
