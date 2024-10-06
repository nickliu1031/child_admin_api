import { Controller, Get, Post, Query, Body } from '@nestjs/common';
import { NavbarContentService } from './navbar-content.service';
import { NavbarContent } from './navbar-content.entity';

@Controller('navbar-content')
export class NavbarContentController {
  constructor(private readonly navbarContentService: NavbarContentService) {}

  @Post()
  async create(@Body() data: Partial<NavbarContent>): Promise<NavbarContent> {
    return this.navbarContentService.create(data);
  }

  @Get()
  async findAll(): Promise<NavbarContent[]> {
    return this.navbarContentService.findAll();
  }

  @Get('find')
  async findOne(
    @Query('navbarContentId') navbarContentId: number,
  ): Promise<NavbarContent> {
    return this.navbarContentService.findOne(navbarContentId);
  }

  @Post('search')
  async search(@Body() searchParams: any) {
    return this.navbarContentService.search(searchParams);
  }
}
