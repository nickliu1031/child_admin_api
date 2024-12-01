import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CaseAcceptList } from './case-accept-list.entity';

@Injectable()
export class CaseAcceptListService {
  constructor(
    @InjectRepository(CaseAcceptList)
    private caseAcceptListRepository: Repository<CaseAcceptList>,
  ) {}

  async create(data: Partial<CaseAcceptList>): Promise<CaseAcceptList> {
    const newEntry = this.caseAcceptListRepository.create(data);
    return this.caseAcceptListRepository.save(newEntry);
  }

  async findAll(): Promise<CaseAcceptList[]> {
    return this.caseAcceptListRepository.find();
  }

  async findOne(id: number): Promise<CaseAcceptList> {
    return this.caseAcceptListRepository.findOneBy({ CASE_ACCEPT_LIST_ID: id });
  }
}
