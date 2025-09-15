import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';
import { ApiAccessService } from './ApiAccess.service';

@Injectable()
export class ApiAccessGuard implements CanActivate {
  constructor(private apiAccessService: ApiAccessService) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const method = request.method;
    const user = request.session?.user; // 🔁 session 取得登入者
    const role_type = user?.role_type;

    const basePath = '/api';
    const routePath = request.route?.path; // /findOldCase
    const api_path = `${basePath}${routePath}`; // ➕ /api/apply-join-contact/findOldCase

    if (!api_path || !method || !role_type) {
      throw new ForbiddenException('API 權限資訊不足');
    }

    const apiAccess = await this.apiAccessService.findByPathAndMethod(api_path, method);

    if (!apiAccess) {
      throw new ForbiddenException('找不到對應的 API 權限定義');
    }

    const allowedRoles = apiAccess.role_types.split(',').map(r => r.trim());
    const isAllowed = allowedRoles.includes(role_type.toString());

    if (!isAllowed) {
      throw new ForbiddenException('您沒有權限使用此 API');
    }

    return true;
  }
}

