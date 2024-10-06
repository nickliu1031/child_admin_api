import { Controller, Get, Post, Query, Body } from '@nestjs/common';
import { NavbarService } from './navbar.service';
import { Navbar } from './navbar.entity';

@Controller('navbar')
export class NavbarController {
  constructor(private readonly navbarService: NavbarService) {}

  @Post()
  async create(@Body() data: Partial<Navbar>): Promise<Navbar> {
    return this.navbarService.create(data);
  }

  @Get()
  async findAll(): Promise<Navbar[]> {
    return this.navbarService.findAll();
  }

  @Get('find')
  async findOne(@Query('navbarId') navbarId: number): Promise<Navbar> {
    return this.navbarService.findOne(navbarId);
  }

  @Post('search')
  async search(@Body() searchParams: any) {
    return this.navbarService.search(searchParams);
  }
}
