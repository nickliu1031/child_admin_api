import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('videos')
export class Video {
  @PrimaryGeneratedColumn({ name: 'video_id', type: 'int' })
  video_id: number;

  @Column({ name: 'video_url', type: 'text', nullable: true })
  video_url: string | null;

  @Column({ name: 'video_name', type: 'varchar', length: 50, nullable: true })
  video_name: string | null;

  @Column({ name: 'del_flag', type: 'varchar', length: 1, default: () => "'N'" })
  del_flag: string;

  @Column({ name: 'selected', type: 'bit', default: false })
  selected: boolean;

  @Column({ name: 'start_date', type: 'datetime', nullable: true, comment: '開始撥放的日期時間' })
  start_date: Date | null;

  @Column({ name: 'end_date', type: 'datetime', nullable: true, comment: '結束撥放的日期時間' })
  end_date: Date | null;
}