import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PageAccess } from './PageAccess.entity';
import { PageAccessService } from './PageAccess.service';
import { PageAccessController } from './PageAccess.controller';

@Module({
  imports: [TypeOrmModule.forFeature([PageAccess])],
  providers: [PageAccessService],
  controllers: [PageAccessController],
  exports: [PageAccessService],
})
export class PageAccessModule {}