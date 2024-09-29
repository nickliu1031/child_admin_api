
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApplyJoinContactService } from './apply-join-contact.service';
import { ApplyJoinContactController } from './apply-join-contact.controller';
import { ApplyJoinContact } from './apply-join-contact.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ApplyJoinContact])],
  controllers: [ApplyJoinContactController],
  providers: [ApplyJoinContactService],
})
export class ApplyJoinContactModule {}
