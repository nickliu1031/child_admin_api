import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Unit } from './unit.entity';

@Injectable()
export class UnitService {
  constructor(
    @InjectRepository(Unit)
    private unitRepository: Repository<Unit>,
  ) {}

  async create(data: Partial<Unit>): Promise<Unit> {
    const newEntry = this.unitRepository.create(data);
    return this.unitRepository.save(newEntry);
  }

  async findAll(): Promise<Unit[]> {
    return this.unitRepository.find();
  }

  async findOne(unitId: number): Promise<Unit> {
    return this.unitRepository.findOneBy({ unitId });
  }

  async search(searchParams: any) {
    const query = this.unitRepository
      .createQueryBuilder('unit')
      .select(['unit.unitId', 'unit.name', 'unit.code']);

    if (searchParams.name) {
      query.andWhere('unit.name = :name', {
        name: searchParams.name,
      });
    }

    return query.getMany();
  }
}
