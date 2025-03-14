import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrganLevel } from './OrganLevel.entity';

@Injectable()
export class OrganLevelService {
  constructor(
    @InjectRepository(OrganLevel)
    private OrganLevelRepository: Repository<OrganLevel>,
  ) { }

  async findAll(): Promise<any> {
    return this.OrganLevelRepository.find();
  }

  async findByLevelCode(
    LevelCode: string,
  ): Promise<any> {
    return this.OrganLevelRepository.find({
      where: {
        LevelCode: LevelCode,
      },
    });
  }
}
