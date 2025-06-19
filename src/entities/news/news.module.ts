import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NewsService } from './news.service';
import { NewsController } from './news.controller';
import { News } from './news.entity';
import { ApiAccessModule } from '../ApiAccess/ApiAccess.module';

@Module({
  imports: [TypeOrmModule.forFeature([News]),
  ApiAccessModule
],
  controllers: [NewsController],
  providers: [NewsService],
  exports: [NewsService],
})
export class NewsModule {}
