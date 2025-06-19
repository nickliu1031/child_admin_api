// import { Controller, Post, Body } from '@nestjs/common';
import { Controller } from '@nestjs/common';
import { NavbarService } from './navbar.service';
// import { Navbar } from './navbar.entity';

@Controller('navbar')
export class NavbarController {
  constructor(private readonly navbarService: NavbarService) {}

  // @Post()
  // async create(@Body() data: Partial<Navbar>): Promise<Navbar> {
  //   return this.navbarService.create(data);
  // }

  // @Post('search')
  // async search(@Body() searchParams: any) {
  //   return this.navbarService.search(searchParams);
  // }
}
