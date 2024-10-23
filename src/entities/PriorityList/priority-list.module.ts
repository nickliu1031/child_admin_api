import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PriorityListService } from './priority-list.service';
import { PriorityListController } from './priority-list.controller';
import { PriorityList } from './priority-list.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PriorityList])],
  controllers: [PriorityListController],
  providers: [PriorityListService],
})
export class PriorityListModule {}
