import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CodeDtlService } from './code-dtl.service';
import { CodeDtlController } from './code-dtl.controller';
import { CodeDtl } from './code-dtl.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CodeDtl])],
  controllers: [CodeDtlController],
  providers: [CodeDtlService],
})
export class CodeDtlModule {}
