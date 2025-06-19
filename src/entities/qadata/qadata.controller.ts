import { Controller, Post, Body } from '@nestjs/common';
import { QADataService } from './qadata.service';
// import { QAData } from './qadata.entity';


@Controller('qadata')
export class QADataController {
  constructor(private readonly QADataService: QADataService) {}

  // @Post()
  // async create(@Body() data: Partial<QAData>): Promise<QAData> {
  //   return this.QADataService.create(data);
  // }

  // @Get()
  // async findAll(): Promise<QAData[]> {
  //   return this.QADataService.findAll();
  // }

  // @Get('find')
  // async findOne(@Query('qaId') qaId: number): Promise<QAData> {
  //   return this.QADataService.findOne(qaId);
  // }

  @Post('search')
  async search(@Body() searchParams: any) {
    return this.QADataService.search(searchParams);
  }

}
