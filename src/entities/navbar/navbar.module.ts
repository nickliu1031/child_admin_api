import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NavbarService } from './navbar.service';
import { NavbarController } from './navbar.controller';
import { Navbar } from './navbar.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Navbar])],
  controllers: [NavbarController],
  providers: [NavbarService],
})
export class NavbarModule {}
