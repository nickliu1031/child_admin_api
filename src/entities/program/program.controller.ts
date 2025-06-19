// import { Controller, Get, Post, Query, Body } from '@nestjs/common';
import { Controller } from '@nestjs/common';
import { ProgramService } from './program.service';
// import { Program } from './program.entity';

@Controller('program')
export class ProgramController {
  constructor(private readonly programService: ProgramService) {}

  // @Post()
  // async create(@Body() data: Partial<Program>): Promise<Program> {
  //   return this.programService.create(data);
  // }

  // @Get()
  // async findAll(): Promise<Program[]> {
  //   return this.programService.findAll();
  // }

  // @Get('find')
  // async findOne(@Query('programId') programId: number): Promise<Program> {
  //   return this.programService.findOne(programId);
  // }

  // @Post('search')
  // async search(@Body() searchParams: any) {
  //   return this.programService.search(searchParams);
  // }
}
