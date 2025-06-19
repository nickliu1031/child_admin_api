// import { Controller, Post, Body } from '@nestjs/common';
import { Controller } from '@nestjs/common';
import { CaseAcceptListService } from './case-accept-list.service';
// import { CaseAcceptList } from './case-accept-list.entity';

@Controller('caseacceptlist')
export class CaseAcceptListController {
  constructor(private readonly caseAcceptListService: CaseAcceptListService) {}

  // @Post()
  // async create(@Body() data: Partial<CaseAcceptList>): Promise<CaseAcceptList> {
  //   return this.caseAcceptListService.create(data);
  // }

  // @Get()
  // async findAll(): Promise<CaseAcceptList[]> {
  //   return this.caseAcceptListService.findAll();
  // }

  // @Get('find')
  // async findOne(@Query('id') id: number): Promise<CaseAcceptList> {
  //   return this.caseAcceptListService.findOne(id);
  // }
}
