import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Program } from './program.entity';

@Injectable()
export class ProgramService {
  constructor(
    @InjectRepository(Program)
    private programRepository: Repository<Program>,
  ) {}

  async create(data: Partial<Program>): Promise<Program> {
    const newEntry = this.programRepository.create(data);
    return this.programRepository.save(newEntry);
  }

  async findAll(): Promise<Program[]> {
    return this.programRepository.find();
  }

  async findOne(programId: number): Promise<Program> {
    return this.programRepository.findOneBy({ programId });
  }

  async search(searchParams: any) {
    const query = this.programRepository
      .createQueryBuilder('program')
      .select(['program.programId', 'program.name', 'program.href']);

    if (searchParams.name) {
      query.andWhere('program.name = :name', {
        name: searchParams.name,
      });
    }

    return query.getMany();
  }
}
