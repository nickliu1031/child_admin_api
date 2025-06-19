import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('ApiAccess')
export class ApiAccess {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'nvarchar', length: 100 })
    api_name: string;

    @Column({ type: 'nvarchar', length: 255 })
    api_path: string;

    @Column({ type: 'nvarchar', length: 100 })
    api_controller: string;

    @Column({ type: 'nvarchar', length: 10 })
    method: string;

    @Column({ type: 'nvarchar', length: 50 })
    role_types: string;

    @Column({ type: 'nvarchar', length: 'MAX' })
    description: string;

    @Column({ type: 'bit' })
    is_sensitive: boolean;
}
