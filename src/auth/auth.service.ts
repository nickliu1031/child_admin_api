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
    const payload = {
      username: user.USERNAME,
      userId: user.ACCOUNT_ID,
      cName: user.C_NAME,
      unitId: user.UNIT_ID,
      roleType: user.ROLE_TYPE,
    };
    return {
      // access_token: this.jwtService.sign(payload),
      username: user.USERNAME,
      userId: user.ACCOUNT_ID,
      cName: user.C_NAME,
      unitId: user.UNIT_ID,
      roleType: user.ROLE_TYPE,
    };
  }
}
