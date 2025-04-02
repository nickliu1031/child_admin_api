import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PasswordHistory } from './passwordHistory.entity';
import { PasswordHistoryService } from './passwordHistory.service';
import { PasswordHistoryController } from './passwordHistory.controller';

@Module({
  imports: [TypeOrmModule.forFeature([PasswordHistory]),],
  controllers: [PasswordHistoryController],
  providers: [PasswordHistoryService],
  exports: [PasswordHistoryService],
})
export class PasswordHistoryModule {}