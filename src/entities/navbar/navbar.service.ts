import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Navbar } from './navbar.entity';

@Injectable()
export class NavbarService {
  constructor(
    @InjectRepository(Navbar)
    private navbarRepository: Repository<Navbar>,
  ) {}

  async create(data: Partial<Navbar>): Promise<Navbar> {
    const newEntry = this.navbarRepository.create(data);
    return this.navbarRepository.save(newEntry);
  }

  async findAll(): Promise<Navbar[]> {
    return this.navbarRepository.find();
  }

  async findOne(navbarId: number): Promise<Navbar> {
    return this.navbarRepository.findOneBy({ navbarId });
  }

  async search(searchParams: any) {
    const query = this.navbarRepository
      .createQueryBuilder('navbar')
      .select(['navbar.navbarId', 'navbar.name', 'navbar.type']);

    if (searchParams.name) {
      query.andWhere('navbar.name = :name', {
        name: searchParams.name,
      });
    }

    return query.getMany();
  }
}
