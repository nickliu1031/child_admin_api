import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganLevelService } from './OrganLevel.service';
import { OrganLevelController } from './OrganLevel.controller';
import { OrganLevel } from './OrganLevel.entity';

@Module({
  imports: [TypeOrmModule.forFeature([OrganLevel])],
  controllers: [OrganLevelController],
  providers: [OrganLevelService],
})
export class OrganLevelModule {}
