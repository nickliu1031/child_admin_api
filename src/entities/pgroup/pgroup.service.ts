import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PGroup } from './pgroup.entity';

@Injectable()
export class PGroupService {
  constructor(
    @InjectRepository(PGroup)
    private pgroupRepository: Repository<PGroup>,
  ) {}

  async create(data: Partial<PGroup>): Promise<PGroup> {
    const newEntry = this.pgroupRepository.create(data);
    return this.pgroupRepository.save(newEntry);
  }

  async findAll(): Promise<PGroup[]> {
    return this.pgroupRepository.find();
  }

  async findOne(pgroupId: number): Promise<PGroup> {
    return this.pgroupRepository.findOneBy({ pgroupId });
  }

  async search(searchParams: any) {
    const query = this.pgroupRepository
      .createQueryBuilder('pgroup')
      .select(['pgroup.pgroupId', 'pgroup.name', 'pgroup.code']);

    if (searchParams.name) {
      query.andWhere('pgroup.name = :name', {
        name: searchParams.name,
      });
    }

    return query.getMany();
  }
}
