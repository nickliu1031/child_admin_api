import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CityArea } from './cityarea.entity';

@Injectable()
export class CityAreaService {
  constructor(
    @InjectRepository(CityArea)
    private cityareaRepository: Repository<CityArea>,
  ) {}

  // 取得所有城市清單
  findAll(): Promise<CityArea[]> {
    return this.cityareaRepository.find();
  }

  async getZipCodeByCityAndArea(areaCode: string): Promise<string> {
    const cityAreaRecord = await this.cityareaRepository.findOne({
      where: {
        areaCode: areaCode
      }
    });

    return cityAreaRecord?.zipCode || '';
  }
}
