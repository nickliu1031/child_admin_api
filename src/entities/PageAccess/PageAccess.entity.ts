import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('PageAccess')
export class PageAccess {
    @PrimaryGeneratedColumn()
    page_id: number;

    @Column({ type: 'nvarchar', length: 100 })
    page_code: string;

    @Column({ type: 'nvarchar', length: 100 })
    page_type: string;

    @Column({ type: 'nvarchar', length: 100 })
    page_name: string;

    @Column({ type: 'nvarchar', length: 200 })
    route_path: string;

    @Column({ type: 'nvarchar', length: 50 })
    role_types: string;
}

