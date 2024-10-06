import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { KidsCaseBase } from './kids-case-base.entity';

@Injectable()
export class KidsCaseBaseService {
  constructor(
    @InjectRepository(KidsCaseBase)
    private kidsCaseBaseRepository: Repository<KidsCaseBase>,
  ) {}

  async create(data: Partial<KidsCaseBase>): Promise<KidsCaseBase> {
    const newEntry = this.kidsCaseBaseRepository.create(data);
    return this.kidsCaseBaseRepository.save(newEntry);
  }

  async findAll(): Promise<KidsCaseBase[]> {
    return this.kidsCaseBaseRepository.find();
  }

  async findOne(caseId: number): Promise<KidsCaseBase> {
    return this.kidsCaseBaseRepository.findOneBy({ caseId });
  }

  async search(searchParams: any) {
    const query = this.kidsCaseBaseRepository
      .createQueryBuilder('kids')
      .select(['kids.Sno', 'kids.name', 'kids.cityCode', 'kids.zipCode']);

    // 加入過濾條件
    if (searchParams.cityCode) {
      query.andWhere('kids.cityCode = :cityCode', {
        cityCode: searchParams.cityCode,
      });
    }

    return query.getMany();
  }
}
