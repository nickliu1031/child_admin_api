import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommonModule } from '../../common/common.module';
import { BirthNotificationService } from './BirthNotification.service';
import { BirthNotificationController } from './BirthNotification.controller';
import { BirthNotification } from './BirthNotification.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([BirthNotification]),
    CommonModule
  ],
  controllers: [BirthNotificationController],
  providers: [BirthNotificationService],
})
export class BirthNotificationModule { }
