import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PriorityList } from './priority-list.entity';

@Injectable()
export class PriorityListService {
  constructor(
    @InjectRepository(PriorityList)
    private priorityListRepository: Repository<PriorityList>,
  ) {}

  async create(data: Partial<PriorityList>): Promise<PriorityList> {
    const newEntry = this.priorityListRepository.create(data);
    return this.priorityListRepository.save(newEntry);
  }

  async findAll(): Promise<PriorityList[]> {
    return this.priorityListRepository.find();
  }

  async findOne(id: number): Promise<PriorityList> {
    return this.priorityListRepository.findOneBy({ PRIORITY_LIST_ID: id });
  }
}
