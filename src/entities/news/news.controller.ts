import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { NewsService } from './news.service';
import { News } from './news.entity';
import { ApiAccessGuard } from '../ApiAccess/api-access.guard';


@Controller('news')
export class NewsController {
  constructor(private readonly newsService: NewsService) { }

  // @Post()
  // async create(@Body() data: Partial<News>): Promise<News> {
  //   return this.newsService.create(data);
  // }

  // @Get('find')
  // async findOne(@Query('newsId') newsId: number): Promise<News> {
  //   return this.newsService.findOne(newsId);
  // }

  @Post('find')
  async findOne(@Body('newsId') newsId: number): Promise<News> {
    return this.newsService.findOne(newsId);
  }


  // @Post('search')
  // async search(@Body() searchParams: any) {
  //   return this.newsService.search(searchParams);
  // }

  @UseGuards(ApiAccessGuard)
  @Post('updateContent')
  async updateContent(@Body() body: { newsId: number; content: string }) {
    return this.newsService.updateContent(body.newsId, body.content);
  }
}
