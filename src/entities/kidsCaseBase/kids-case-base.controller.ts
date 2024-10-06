import { Controller, Get, Post, Query, Body } from '@nestjs/common';
import { KidsCaseBaseService } from './kids-case-base.service';
import { KidsCaseBase } from './kids-case-base.entity';

@Controller('kids-case-base')
export class KidsCaseBaseController {
  constructor(private readonly kidsCaseBaseService: KidsCaseBaseService) {}

  @Post()
  async create(@Body() data: Partial<KidsCaseBase>): Promise<KidsCaseBase> {
    return this.kidsCaseBaseService.create(data);
  }

  @Get()
  async findAll(): Promise<KidsCaseBase[]> {
    return this.kidsCaseBaseService.findAll();
  }

  @Get('find')
  async findOne(@Query('caseId') caseId: number): Promise<KidsCaseBase> {
    return this.kidsCaseBaseService.findOne(caseId);
  }

  @Post('search')
  async search(@Body() searchParams: any) {
    return this.kidsCaseBaseService.search(searchParams);
  }
}
