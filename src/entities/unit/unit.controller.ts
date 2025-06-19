// import { Controller, Get, Post, Query, Body } from '@nestjs/common';
import { Controller } from '@nestjs/common';
import { UnitService } from './unit.service';
// import { Unit } from './unit.entity';

@Controller('unit')
export class UnitController {
  constructor(private readonly unitService: UnitService) {}

  // @Post()
  // async create(@Body() data: Partial<Unit>): Promise<Unit> {
  //   return this.unitService.create(data);
  // }

  // @Get()
  // async findAll(): Promise<Unit[]> {
  //   return this.unitService.findAll();
  // }

  // @Get('find')
  // async findOne(@Query('unitId') unitId: number): Promise<Unit> {
  //   return this.unitService.findOne(unitId);
  // }

  // @Post('search')
  // async search(@Body() searchParams: any) {
  //   return this.unitService.search(searchParams);
  // }
}
