import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PGroupService } from './pgroup.service';
import { PGroupController } from './pgroup.controller';
import { PGroup } from './pgroup.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PGroup])],
  controllers: [PGroupController],
  providers: [PGroupService],
})
export class PGroupModule {}
