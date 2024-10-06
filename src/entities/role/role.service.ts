import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './role.entity';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) {}

  async create(data: Partial<Role>): Promise<Role> {
    const newEntry = this.roleRepository.create(data);
    return this.roleRepository.save(newEntry);
  }

  async findAll(): Promise<Role[]> {
    return this.roleRepository.find();
  }

  async findOne(roleId: number): Promise<Role> {
    return this.roleRepository.findOneBy({ roleId });
  }

  async search(searchParams: any) {
    const query = this.roleRepository
      .createQueryBuilder('role')
      .select(['role.roleId', 'role.code', 'role.codeDesc']);

    if (searchParams.code) {
      query.andWhere('role.code = :code', {
        code: searchParams.code,
      });
    }

    return query.getMany();
  }
}
