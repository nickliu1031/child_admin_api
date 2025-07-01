import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommonModule } from '../../common/common.module';
import { CreditService } from './credit.service';
import { CreditController } from './credit.controller';
import { QSCourseELearning } from './QS_CourseELearning.entity';
import { QSCourseELearningSection } from './QS_CourseELearningSection.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([QSCourseELearning, QSCourseELearningSection]),
    CommonModule
  ],
  controllers: [CreditController],
  providers: [CreditService],
})
export class CreditModule { }
