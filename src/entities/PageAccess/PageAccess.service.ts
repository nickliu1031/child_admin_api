import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PageAccess } from './PageAccess.entity';

@Injectable()
export class PageAccessService {
  constructor(
    @InjectRepository(PageAccess)
    private pageAccessRepository: Repository<PageAccess>,
  ) {}

  async findAll(): Promise<PageAccess[]> {
    return this.pageAccessRepository.find();
  }

  async findByRoutePath(route_path: string): Promise<PageAccess | null> {
    return this.pageAccessRepository.findOne({ where: { route_path } });
  }
}