import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QADataService } from './qadata.service';
import { QADataController } from './qadata.controller';
import { QAData } from './qadata.entity';

@Module({
  imports: [TypeOrmModule.forFeature([QAData])],
  controllers: [QADataController],
  providers: [QADataService],
})
export class QADataModule {}
