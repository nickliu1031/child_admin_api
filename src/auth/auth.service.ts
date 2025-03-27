import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AccountService } from '../entities/account/account.service';
// import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private accountService: AccountService,
    // private jwtService: JwtService,
  ) {}

  async validateUser(username: string, pass: string): Promise<any> {
    const user = await this.accountService.validateUser(username, pass);
    if (user) {
      return user;
    }
    throw new UnauthorizedException('Invalid credentials');
  }

  async login(user: any) {
    return {
      useraccount: user.useraccount,
      username: user.username,
      unit_id: user.unit_id,
      role_type: user.role_type,
      priorityHospcode: user.priorityHospcode,
      TransferHospsName: user.TransferHospsName,
      priorityCitycode: user.priorityCitycode,
      priorityAreacode: user.priorityAreacode,
      ProcessUnit: user.ProcessUnit
    };
  }
}
