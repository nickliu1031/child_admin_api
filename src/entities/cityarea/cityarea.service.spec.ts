import { Test, TestingModule } from '@nestjs/testing';
import { CityAreaService } from './cityarea.service';

describe('CityAreaService', () => {
  let service: CityAreaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CityAreaService],
    }).compile();

    service = module.get<CityAreaService>(CityAreaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
