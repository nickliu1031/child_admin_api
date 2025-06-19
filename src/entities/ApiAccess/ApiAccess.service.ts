import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiAccess } from './ApiAccess.entity';

@Injectable()
export class ApiAccessService {
  constructor(
    @InjectRepository(ApiAccess)
    private apiAccessRepository: Repository<ApiAccess>,
  ) {}

  async findAll(): Promise<ApiAccess[]> {
    return this.apiAccessRepository.find();
  }

  async findByPathAndMethod(api_path: string, method: string): Promise<ApiAccess | null> {
    return this.apiAccessRepository.findOne({ where: { api_path, method } });
  }
}
