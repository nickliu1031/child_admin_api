import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PageAccessService } from './PageAccess.service';
import { ApiAccessGuard } from '../ApiAccess/api-access.guard';

@UseGuards(ApiAccessGuard)
@Controller('PageAccess')
export class PageAccessController {
  pageAccessRepository: any;
  constructor(private readonly pageAccessService: PageAccessService) {}

  @Post('getAllowedRoles')
  async checkAccess(@Body() body: { basePath: string; role_type: string }) {
    const { basePath, role_type } = body;

    const page = await this.pageAccessService.findByRoutePath(basePath);
    if (!page) {
      return { allowLogin: false };
    }

    const allowedRoles = page.role_types.split(',').map((r) => r.trim());
    const hasAccess = allowedRoles.includes(role_type);

    return { allowLogin: hasAccess };
  }
}