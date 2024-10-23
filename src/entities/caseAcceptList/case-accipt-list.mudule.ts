import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaseAcceptListService } from './case-accept-list.service';
import { CaseAcceptListController } from './case-accept-list.controller';
import { CaseAcceptList } from './case-accept-list.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CaseAcceptList])],
  controllers: [CaseAcceptListController],
  providers: [CaseAcceptListService],
})
export class ApplyJoinContactModule {}
