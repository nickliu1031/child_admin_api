import { Controller, Post, Body } from '@nestjs/common';
import { CreditService } from './credit.service';

@Controller('credit')
export class CreditController {
  constructor(private readonly creditService: CreditService) { }

  @Post('get_credit')
  async get_credit(@Body() data: any): Promise<any> {
    return this.creditService.data_get_credit(data);
  }

  @Post('get_courses')
  async get_courses(@Body() data: any): Promise<any> {
    return this.creditService.data_get_courses(data);
  }
}
