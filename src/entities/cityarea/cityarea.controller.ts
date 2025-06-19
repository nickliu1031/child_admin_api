import { Controller, Post } from '@nestjs/common';
import { CityAreaService } from './cityarea.service';
import { CityArea } from './cityarea.entity';

@Controller('cityarea')
export class CityAreaController {
  constructor(private readonly cityareaService: CityAreaService) { }

  @Post()
  findAll(): Promise<CityArea[]> {
    return this.cityareaService.findAll();
  }

}
