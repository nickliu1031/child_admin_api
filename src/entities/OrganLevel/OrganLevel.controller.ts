import { Controller, Get, Query } from '@nestjs/common';
import { OrganLevelService } from './OrganLevel.service';
import { OrganLevel } from './OrganLevel.entity';

@Controller('OrganLevel')
export class OrganLevelController {
  constructor(private readonly OrganLevelService: OrganLevelService) { }

  @Get()
  async findAll(): Promise<OrganLevel[]> {
    return this.OrganLevelService.findAll();
  }

  @Get('find')
  async findByLevelCode(
    @Query('LevelCode') LevelCode: string,
  ): Promise<OrganLevel> {
    return this.OrganLevelService.findByLevelCode(LevelCode);
  }
}
