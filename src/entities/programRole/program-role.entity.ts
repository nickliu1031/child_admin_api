import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('PROGRAM_ROLE')
export class ProgramRole {
  @PrimaryGeneratedColumn('increment')
  programRoleId: number;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  createdBy: number;

  @Column({ type: 'datetime' })
  dateCreated: Date;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  lastUpdatedBy: number;

  @Column({ type: 'timestamp' })
  lastUpdated: Date;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  programId: number;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  roleId: number;
}
