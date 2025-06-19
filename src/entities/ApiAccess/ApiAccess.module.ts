import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApiAccess } from './ApiAccess.entity';
import { ApiAccessService } from './ApiAccess.service';
import { ApiAccessController } from './ApiAccess.controller';
import { ApiAccessGuard } from './api-access.guard';

@Module({
  imports: [TypeOrmModule.forFeature([ApiAccess])],
  providers: [ApiAccessService, ApiAccessGuard],
  controllers: [ApiAccessController],
  exports: [ApiAccessService, ApiAccessGuard],
})
export class ApiAccessModule {}
