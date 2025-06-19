import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { News } from './news.entity';

@Injectable()
export class NewsService {
  constructor(
    @InjectRepository(News)
    private newsRepository: Repository<News>,
  ) { }

  async create(data: Partial<News>): Promise<News> {
    const newEntry = this.newsRepository.create(data);
    return this.newsRepository.save(newEntry);
  }

  async findAll(): Promise<News[]> {
    return this.newsRepository.find();
  }

  async findOne(newsId: number): Promise<News> {
    return this.newsRepository.findOneBy({ NEWS_ID: newsId });
  }

  async search(searchParams: any) {
    const query = this.newsRepository
      .createQueryBuilder('news')
      .select(['news.newsId', 'news.title', 'news.stDt', 'news.edDt']);

    if (searchParams.title) {
      query.andWhere('news.title = :title', {
        title: searchParams.title,
      });
    }

    return query.getMany();
  }

  async updateContent(newsId: number, content: string): Promise<any> {
    return this.newsRepository.update(
      { NEWS_ID: newsId },
      { CONTENT: content }
    );
  }
}
