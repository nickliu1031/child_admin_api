// import { Controller, Get, Post, Query, Body } from '@nestjs/common';
import { Controller } from '@nestjs/common';
import { RoleService } from './role.service';
// import { Role } from './role.entity';

@Controller('role')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  // @Post()
  // async create(@Body() data: Partial<Role>): Promise<Role> {
  //   return this.roleService.create(data);
  // }

  // @Get()
  // async findAll(): Promise<Role[]> {
  //   return this.roleService.findAll();
  // }

  // @Get('find')
  // async findOne(@Query('roleId') roleId: number): Promise<Role> {
  //   return this.roleService.findOne(roleId);
  // }

  // @Post('search')
  // async search(@Body() searchParams: any) {
  //   return this.roleService.search(searchParams);
  // }
}
