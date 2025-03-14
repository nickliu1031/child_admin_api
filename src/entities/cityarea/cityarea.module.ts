import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CityAreaController } from './cityarea.controller';
import { CityAreaService } from './cityarea.service';
import { CityArea } from './cityarea.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CityArea])],
  controllers: [CityAreaController],
  providers: [CityAreaService],
  exports: [
    CityAreaService,
    TypeOrmModule,
  ],
})
export class CityAreaModule {}
