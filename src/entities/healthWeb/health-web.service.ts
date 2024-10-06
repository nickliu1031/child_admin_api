import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HealthWeb } from './health-web.entity';

@Injectable()
export class HealthWebService {
  constructor(
    @InjectRepository(HealthWeb)
    private healthWebRepository: Repository<HealthWeb>,
  ) {}

  async create(data: Partial<HealthWeb>): Promise<HealthWeb> {
    const newEntry = this.healthWebRepository.create(data);
    return this.healthWebRepository.save(newEntry);
  }

  async findAll(): Promise<HealthWeb[]> {
    return this.healthWebRepository.find();
  }

  async findOne(healthWebId: number): Promise<HealthWeb> {
    return this.healthWebRepository.findOneBy({ healthWebId });
  }

  async search(searchParams: any) {
    const query = this.healthWebRepository
      .createQueryBuilder('health')
      .select(['health.healthWebId', 'health.className', 'health.url']);

    if (searchParams.className) {
      query.andWhere('health.className = :className', {
        className: searchParams.className,
      });
    }

    return query.getMany();
  }
}
