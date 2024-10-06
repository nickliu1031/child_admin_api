import { Controller, Get, Post, Query, Body } from '@nestjs/common';
import { HealthPromotionService } from './health-promotion.service';
import { HealthPromotion } from './health-promotion.entity';

@Controller('health-promotion')
export class HealthPromotionController {
  constructor(
    private readonly healthPromotionService: HealthPromotionService,
  ) {}

  @Post()
  async create(
    @Body() data: Partial<HealthPromotion>,
  ): Promise<HealthPromotion> {
    return this.healthPromotionService.create(data);
  }

  @Get()
  async findAll(): Promise<HealthPromotion[]> {
    return this.healthPromotionService.findAll();
  }

  @Get('find')
  async findOne(
    @Query('healthPromotionId') healthPromotionId: number,
  ): Promise<HealthPromotion> {
    return this.healthPromotionService.findOne(healthPromotionId);
  }

  @Post('search')
  async search(@Body() searchParams: any) {
    return this.healthPromotionService.search(searchParams);
  }
}
