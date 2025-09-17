import { Module, MiddlewareConsumer } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApplyJoinContactService } from './apply-join-contact.service';
import { ApplyJoinContactController } from './apply-join-contact.controller';
import { ApplyJoinContact } from './apply-join-contact.entity';
import { SessionMiddleware } from '../../auth/auth.middleware'; // 導入中間件
import { PriorityList } from '../PriorityList/priority-list.entity';
import { CaseAcceptList } from '../caseAcceptList/case-accept-list.entity';
import { Account } from '../account/account.entity';
import { FormsHead} from '../old_db/entity/formshead.entity';
import { Child } from '../old_db/entity/child.entity';
import { MedicalInstitution } from '../old_db/entity/medicalinstitution.entity';
import { OldDbService } from '../old_db/old_db.service';
import { ApiAccessModule } from '../ApiAccess/ApiAccess.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ApplyJoinContact, CaseAcceptList, Account, PriorityList]),
    TypeOrmModule.forFeature([FormsHead, Child, MedicalInstitution], 'oldConnection'),
    ApiAccessModule
  ],
  controllers: [ApplyJoinContactController],
  providers: [ApplyJoinContactService, OldDbService],
  exports: [ApplyJoinContactService],
})
export class ApplyJoinContactModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(SessionMiddleware) // 使用 Session 中間件
      // .exclude('applyjoincontact/public') // 豁免路徑
      .forRoutes(ApplyJoinContactController); // 應用於該控制器的所有路由
  }
}
