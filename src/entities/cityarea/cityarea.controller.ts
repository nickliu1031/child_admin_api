import { Controller, Get } from '@nestjs/common';
import { CityAreaService } from './cityarea.service';
import { CityArea } from './cityarea.entity';

@Controller('cityarea')
export class CityAreaController {
    constructor(private readonly cityareaService: CityAreaService) {}

    @Get()
    findAll(): Promise<CityArea[]> {
      return this.cityareaService.findAll();
    }
}
