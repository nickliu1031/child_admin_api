import { Controller, Get, Post, Query, Body } from '@nestjs/common';
import { NewsService } from './news.service';
import { News } from './news.entity';

@Controller('news')
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Post()
  async create(@Body() data: Partial<News>): Promise<News> {
    return this.newsService.create(data);
  }

  @Get()
  async findAll(): Promise<News[]> {
    return this.newsService.findAll();
  }

  @Get('find')
  async findOne(@Query('newsId') newsId: number): Promise<News> {
    return this.newsService.findOne(newsId);
  }

  @Post('search')
  async search(@Body() searchParams: any) {
    return this.newsService.search(searchParams);
  }
}
