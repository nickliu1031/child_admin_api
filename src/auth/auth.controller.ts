import { Controller, Post, Body, Session, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('login')
  async login(@Body() body: { username: string; password: string },
    @Session() session: Record<string, any>,) {
    const user = await this.authService.validateUser(
      body.username,
      body.password,
    );
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    session.user = {
      username: user.useraccount,
    };

    return this.authService.login(user);
  }

  // @Post('logout')
  // async logout(@Session() session: Record<string, any>) {
  //   // 檢查是否存在有效的 Session
  //   if (session.user) {
  //     try {
  //       // 使用 await 等待 session 銷毀完成
  //       await new Promise<void>((resolve, reject) => {
  //         session.destroy((err) => {
  //           if (err) {
  //             reject(new Error('Failed to destroy session'));
  //           } else {
  //             resolve();
  //           }
  //         });
  //       });
  //     } catch (err) {
  //       throw new Error('登出失敗: ' + err.message);
  //     }
  //   }
  //   return { message: '登出成功' };
  // }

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
