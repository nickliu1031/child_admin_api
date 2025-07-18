import { Controller, Post, Body } from '@nestjs/common';
import { BirthNotificationService } from './BirthNotification.service';

@Controller('BirthNotification')
export class BirthNotificationController {
  constructor(private readonly BirthNotificationService: BirthNotificationService) { }

  @Post('get_BirthNotification')
  async get_BirthNotification(@Body() data: any): Promise<any> {
    return this.BirthNotificationService.data_get_BirthNotification(data);
  }
}
