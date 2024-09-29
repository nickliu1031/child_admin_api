import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('CityArea') // 對應 MSSQL 的 CityArea 資料表
@Entity({ name: 'CityArea' })
export class CityArea {
  @PrimaryGeneratedColumn() // 自動增長的主鍵欄位
  sno: number;
  
  @Column({ type: 'char', length: 1, nullable: true })
  areaType: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  areaCode: string;

  @Column({ type: 'nvarchar', length: 40, nullable: true })
  areaName: string;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  risAreaCode: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  zipCode: string;

  @Column({ type: 'bit', nullable: true })
  isEnabled: boolean;

  @Column({ type: 'datetime2', nullable: true })
  createDT: Date;

  @Column({ type: 'datetime2', nullable: true })
  modifyDT: Date;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  modifyUser: string;
}