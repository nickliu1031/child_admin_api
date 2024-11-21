import { Controller, Get, Query, Res } from '@nestjs/common';
import { ProxyService } from './proxy.service';
import { Response } from 'express';

@Controller('proxy')
export class ProxyController {
  constructor(private readonly proxyService: ProxyService) {}

  @Get()
  async getProxy(@Query('url') url: string, @Res() res: Response) {
    if (!url) {
      return res.status(400).send('URL query parameter is required');
    }
    try {
      const content = await this.proxyService.fetchExternalContent(url);
      res.send(content); // 回傳從外部網站獲取的內容
    } catch (error) {
      res.status(500).send('Failed to fetch content');
    }
  }
}