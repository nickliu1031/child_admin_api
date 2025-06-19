// import { Controller, Post, Body } from '@nestjs/common';
import { Controller } from '@nestjs/common';
import { AttachmentService } from './attachment.service';
// import { Attachment } from './attachment.entity';

@Controller('attachment')
export class AttachmentController {
  constructor(private readonly attachmentService: AttachmentService) {}

  // @Post()
  // async create(@Body() data: Partial<Attachment>): Promise<Attachment> {
  //   return this.attachmentService.create(data);
  // }

  // @Get()
  // async findAll(): Promise<Attachment[]> {
  //   return this.attachmentService.findAll();
  // }

  // @Get('find')
  // async findOne(
  //   @Query('attachmentId') attachmentId: number,
  // ): Promise<Attachment> {
  //   return this.attachmentService.findOne(attachmentId);
  // }

  // @Post('search')
  // async search(@Body() searchParams: any) {
  //   return this.attachmentService.search(searchParams);
  // }
}
