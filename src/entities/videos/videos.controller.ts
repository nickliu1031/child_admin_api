import { Controller, Post, Body, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer'
import { extname } from 'path'

import { videosService } from './videos.service';
import * as path from 'path';

@Controller('videos')
export class videosController {
  constructor(private readonly videosService: videosService) { }

  @Post('videos_list')
  async videos_list(@Body() data: any): Promise<any> { 
    return this.videosService.data_videos_list(data);
  }

  @Post('video_upload')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      // destination: (process.env.TARGET_ENV) ? join(__dirname, '..', 'uploads/videos') : join(__dirname, '../../../', 'uploads/videos'),
      destination: path.resolve(process.cwd(), './uploads/videos'),
      filename: (req, file, callback) => {
        const fileName = `${new Date().getTime() + extname(file.originalname)}`;
        return callback(null, fileName)
      }
    })
  }))
  async video_upload(@UploadedFile() file, @Body() data: any): Promise<any> {
    if (file) data['video_url'] = file.filename;
    return this.videosService.data_videos_update(data);
  }
}
