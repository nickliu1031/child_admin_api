// import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { Controller } from '@nestjs/common';
import { PriorityListService } from './priority-list.service';
// import { PriorityList } from './priority-list.entity';

@Controller('prioritylist')
export class PriorityListController {
  constructor(private readonly priorityListService: PriorityListService) {}

  // @Post()
  // async create(@Body() data: Partial<PriorityList>): Promise<PriorityList> {
  //   return this.priorityListService.create(data);
  // }

  // @Get()
  // async findAll(): Promise<PriorityList[]> {
  //   return this.priorityListService.findAll();
  // }

  // @Get('find')
  // async findOne(@Query('id') id: number): Promise<PriorityList> {
  //   return this.priorityListService.findOne(id);
  // }
}
