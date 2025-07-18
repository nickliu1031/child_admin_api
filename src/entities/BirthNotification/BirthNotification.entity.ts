import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('BirthNotification')
export class BirthNotification {
  @PrimaryColumn({ type: 'nvarchar', length: 50 })
  BUCODE: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  NBBIRTHPLACE: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  NBBIRTHADDRNAME: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  NBHOSTID: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  HOSTNAME: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  NBADDRNAME: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  NBLIVENAME: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  NBMOLITEL: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  NBHOMETEL: string;

  @Column({ type: 'nvarchar', length: 50, nullable: true })
  NBMOTHERNAME: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  NBMID: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  NBFAID: string;

  @Column({ type: 'date', nullable: true })
  NBBIRTHDAY: Date;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  NBSEX: string;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  NBTI: string;

  @Column({ type: 'nvarchar', length: 10, nullable: true })
  NBTI_SU: string;
}