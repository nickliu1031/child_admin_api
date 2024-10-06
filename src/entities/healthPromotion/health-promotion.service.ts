import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HealthPromotion } from './health-promotion.entity';

@Injectable()
export class HealthPromotionService {
  constructor(
    @InjectRepository(HealthPromotion)
    private healthPromotionRepository: Repository<HealthPromotion>,
  ) {}

  async create(data: Partial<HealthPromotion>): Promise<HealthPromotion> {
    const newEntry = this.healthPromotionRepository.create(data);
    return this.healthPromotionRepository.save(newEntry);
  }

  async findAll(): Promise<HealthPromotion[]> {
    return this.healthPromotionRepository.find();
  }

  async findOne(healthPromotionId: number): Promise<HealthPromotion> {
    return this.healthPromotionRepository.findOneBy({ healthPromotionId });
  }

  async search(searchParams: any) {
    const query = this.healthPromotionRepository
      .createQueryBuilder('health')
      .select(['health.healthPromotionId', 'health.className', 'health.url']);

    if (searchParams.className) {
      query.andWhere('health.className = :className', {
        className: searchParams.className,
      });
    }

    return query.getMany();
  }
}
