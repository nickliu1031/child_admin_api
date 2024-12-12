import { Module, MiddlewareConsumer } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApplyJoinContactService } from './apply-join-contact.service';
import { ApplyJoinContactController } from './apply-join-contact.controller';
import { ApplyJoinContact } from './apply-join-contact.entity';
import { SessionMiddleware } from '../../auth/auth.middleware'; // 導入中間件
import { PriorityList } from '../PriorityList/priority-list.entity';
import { CaseAcceptList } from '../caseAcceptList/case-accept-list.entity';
import { Account } from '../account/account.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ApplyJoinContact, CaseAcceptList, Account, PriorityList])],
  controllers: [ApplyJoinContactController],
  providers: [ApplyJoinContactService],
})
export class ApplyJoinContactModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(SessionMiddleware) // 使用 Session 中間件
      // .exclude('applyjoincontact/public') // 豁免路徑
      .forRoutes(ApplyJoinContactController); // 應用於該控制器的所有路由
  }
}
