import { Controller, Post, Body, Session, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('login')
  async login(@Body() body: { username: string; password: string },
    @Session() session: Record<string, any>,) {
    // console.log(body);
    const user = await this.authService.validateUser(
      body.username,
      body.password,
    );
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    session.user = {
      id: user.ACCOUNT_ID,
      username: user.USERNAME,
      cName: user.C_NAME,
    };

    return this.authService.login(user);
  }

  @Post('logout')
  async logout(@Session() session: Record<string, any>) {
    // 檢查是否存在有效的 Session
    if (session.user) {
      session.destroy((err) => {
        if (err) {
          throw new Error('Failed to destroy session');
        }
      });
    }
    return { message: 'Logout successful' };
  }
}
