import { Injectable } from '@nestjs/common';
import { AccountService } from '../entities/account/account.service';

@Injectable()
export class AuthService {
  constructor(
    private accountService: AccountService,
  ) { }

  async validateUser(username: string): Promise<any> {
    const user = await this.accountService.validateUser(username);
    if (!user) {
      return null;
    } else {
      return user;
    }
  }

  async login(user: any) {
    return {
      account_id: user.account_id,
      useraccount: user.useraccount,
      username: user.username,
      email: user.email,
      unit_id: user.unit_id,
      role_type: user.role_type,
      userHospcode: user.priorityHospcode,
      userHospsName: user.TransferHospsName,
      userCitycode: user.priorityCitycode,
      userAreacode: user.priorityAreacode,
      ProcessUnit: user.ProcessUnit
    };
  }
}
