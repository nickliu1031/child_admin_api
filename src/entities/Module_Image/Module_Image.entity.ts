import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('Module_Image')
export class ModuleImage {
    @PrimaryGeneratedColumn('uuid')
    ID: string;

    @Column('uuid', { nullable: true })
    ItemID: string | null;

    @Column('nvarchar', { length: 400, nullable: true })
    ImageDescription: string | null;

    @Column('nvarchar', { length: 200, nullable: true })
    ImageName: string | null;

    @Column('nvarchar', { length: 4000, nullable: true })
    ImageSummary: string | null;

    @Column('nvarchar', { length: 300, nullable: true })
    LinkURL: string | null;

    @Column('nvarchar', { length: 100, nullable: true })
    WebControlID: string | null;

    @CreateDateColumn({ type: 'smalldatetime', nullable: true })
    CreateDate: Date | null;

    @Column('tinyint', { nullable: true })
    Sort: number | null;
}