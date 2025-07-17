import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommonModule } from '../../common/common.module';
import { videosService } from './videos.service';
import { videosController } from './videos.controller';
import { Video } from './videos.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Video]),
    CommonModule
  ],
  controllers: [videosController],
  providers: [videosService],
})
export class videosModule { }