import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PageAccess } from './PageAccess.entity';
import { PageAccessService } from './PageAccess.service';
import { PageAccessController } from './PageAccess.controller';
import { ApiAccessModule } from '../ApiAccess/ApiAccess.module';

@Module({
  imports: [TypeOrmModule.forFeature([PageAccess]),
  ApiAccessModule
],
  providers: [PageAccessService],
  controllers: [PageAccessController],
  exports: [PageAccessService],
})
export class PageAccessModule {}