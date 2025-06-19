// import { Controller, Post, Body } from '@nestjs/common';
import { Controller } from '@nestjs/common';
import { HealthPromotionService } from './health-promotion.service';
// import { HealthPromotion } from './health-promotion.entity';

@Controller('health-promotion')
export class HealthPromotionController {
  constructor(
    private readonly healthPromotionService: HealthPromotionService,
  ) {}

  // @Post()
  // async create(
  //   @Body() data: Partial<HealthPromotion>,
  // ): Promise<HealthPromotion> {
  //   return this.healthPromotionService.create(data);
  // }

  // @Post('search')
  // async search(@Body() searchParams: any) {
  //   return this.healthPromotionService.search(searchParams);
  // }
}
