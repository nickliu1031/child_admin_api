// import { Controller, Post, Body } from '@nestjs/common';
import { Controller} from '@nestjs/common';
import { HealthWebService } from './health-web.service';
// import { HealthWeb } from './health-web.entity';

@Controller('health-web')
export class HealthWebController {
  constructor(private readonly healthWebService: HealthWebService) {}

  // @Post()
  // async create(@Body() data: Partial<HealthWeb>): Promise<HealthWeb> {
  //   return this.healthWebService.create(data);
  // }

  // @Post('search')
  // async search(@Body() searchParams: any) {
  //   return this.healthWebService.search(searchParams);
  // }
}
