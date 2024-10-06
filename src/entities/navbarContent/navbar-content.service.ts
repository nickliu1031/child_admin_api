import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NavbarContent } from './navbar-content.entity';

@Injectable()
export class NavbarContentService {
  constructor(
    @InjectRepository(NavbarContent)
    private navbarContentRepository: Repository<NavbarContent>,
  ) {}

  async create(data: Partial<NavbarContent>): Promise<NavbarContent> {
    const newEntry = this.navbarContentRepository.create(data);
    return this.navbarContentRepository.save(newEntry);
  }

  async findAll(): Promise<NavbarContent[]> {
    return this.navbarContentRepository.find();
  }

  async findOne(navbarContentId: number): Promise<NavbarContent> {
    return this.navbarContentRepository.findOneBy({ navbarContentId });
  }

  async search(searchParams: any) {
    const query = this.navbarContentRepository
      .createQueryBuilder('navbarContent')
      .select([
        'navbarContent.navbarContentId',
        'navbarContent.url',
        'navbarContent.content',
      ]);

    if (searchParams.url) {
      query.andWhere('navbarContent.url = :url', {
        url: searchParams.url,
      });
    }

    return query.getMany();
  }
}
