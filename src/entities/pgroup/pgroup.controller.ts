// import { Controller, Get, Post, Query, Body } from '@nestjs/common';
import { Controller } from '@nestjs/common';
import { PGroupService } from './pgroup.service';
// import { PGroup } from './pgroup.entity';

@Controller('pgroup')
export class PGroupController {
  constructor(private readonly pgroupService: PGroupService) {}

  // @Post()
  // async create(@Body() data: Partial<PGroup>): Promise<PGroup> {
  //   return this.pgroupService.create(data);
  // }

  // @Get()
  // async findAll(): Promise<PGroup[]> {
  //   return this.pgroupService.findAll();
  // }

  // @Get('find')
  // async findOne(@Query('pgroupId') pgroupId: number): Promise<PGroup> {
  //   return this.pgroupService.findOne(pgroupId);
  // }

  // @Post('search')
  // async search(@Body() searchParams: any) {
  //   return this.pgroupService.search(searchParams);
  // }
}
