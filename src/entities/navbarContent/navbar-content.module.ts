import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NavbarContentService } from './navbar-content.service';
import { NavbarContentController } from './navbar-content.controller';
import { NavbarContent } from './navbar-content.entity';

@Module({
  imports: [TypeOrmModule.forFeature([NavbarContent])],
  controllers: [NavbarContentController],
  providers: [NavbarContentService],
})
export class NavbarContentModule {}
