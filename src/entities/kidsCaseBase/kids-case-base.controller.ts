// import { Controller, Post, Body } from '@nestjs/common';
import { Controller } from '@nestjs/common';
import { KidsCaseBaseService } from './kids-case-base.service';
// import { KidsCaseBase } from './kids-case-base.entity';

@Controller('kids-case-base')
export class KidsCaseBaseController {
  constructor(private readonly kidsCaseBaseService: KidsCaseBaseService) {}

  // @Post()
  // async create(@Body() data: Partial<KidsCaseBase>): Promise<KidsCaseBase> {
  //   return this.kidsCaseBaseService.create(data);
  // }

  // @Post('search')
  // async search(@Body() searchParams: any) {
  //   return this.kidsCaseBaseService.search(searchParams);
  // }
}
