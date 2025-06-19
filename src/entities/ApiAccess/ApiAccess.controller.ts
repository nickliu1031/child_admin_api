import { Controller, Post, Body } from '@nestjs/common';
import { ApiAccessService } from './ApiAccess.service';

@Controller('ApiAccess')
export class ApiAccessController {
  constructor(private readonly apiAccessService: ApiAccessService) {}

  @Post('getAllowedRoles')
  async checkAccess(@Body() body: { api_path: string; method: string; role_type: string }) {
    const { api_path, method, role_type } = body;

    const api = await this.apiAccessService.findByPathAndMethod(api_path, method);
    if (!api) {
      return { allowAccess: false };
    }

    const allowedRoles = api.role_types.split(',').map((r) => r.trim());
    const hasAccess = allowedRoles.includes(role_type);

    return { allowAccess: hasAccess };
  }
}
