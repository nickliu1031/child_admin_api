// import { Controller, Post, Body } from '@nestjs/common';
import { Controller } from '@nestjs/common';
import { NavbarContentService } from './navbar-content.service';
// import { NavbarContent } from './navbar-content.entity';

@Controller('navbar-content')
export class NavbarContentController {
  constructor(private readonly navbarContentService: NavbarContentService) {}

  // @Post()
  // async create(@Body() data: Partial<NavbarContent>): Promise<NavbarContent> {
  //   return this.navbarContentService.create(data);
  // }

  // @Post('search')
  // async search(@Body() searchParams: any) {
  //   return this.navbarContentService.search(searchParams);
  // }
}
