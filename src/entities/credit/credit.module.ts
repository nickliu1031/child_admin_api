import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreditService } from './credit.service';
import { CreditController } from './credit.controller';
import { PriorityLis } from './credit.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PriorityLis])],
  controllers: [CreditController],
  providers: [CreditService],
})
export class CreditModule { }
