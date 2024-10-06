import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('ATTACHMENT')
export class Attachment {
  @PrimaryGeneratedColumn('increment')
  attachmentId: number;

  @Column({ type: 'numeric', precision: 5, scale: 0 })
  version: number;

  @Column({ type: 'nvarchar', length: 50 })
  createdBy: string;

  @Column({ type: 'datetime' })
  dateCreated: Date;

  @Column({ type: 'nvarchar', length: 50 })
  lastUpdatedBy: string;

  @Column({ type: 'datetime' })
  lastUpdated: Date;

  @Column({ type: 'nvarchar', length: 20 })
  ref: string;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  refId: number;

  @Column({ type: 'numeric', precision: 10, scale: 0 })
  uploadId: number;

  @Column({ type: 'nvarchar', length: 100 })
  uploadName: string;

  @Column({ type: 'nvarchar', length: 100 })
  displayName: string;

  @Column({ type: 'nvarchar', length: 100 })
  serverName: string;

  @Column({ type: 'nvarchar', length: 1000 })
  commits: string;

  @Column({ type: 'bit' })
  isDel: boolean;
}
