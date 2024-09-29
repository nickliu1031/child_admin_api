import { Test, TestingModule } from '@nestjs/testing';
import { CityAreaController } from './cityarea.controller';

describe('CityAreaController', () => {
  let controller: CityAreaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CityAreaController],
    }).compile();

    controller = module.get<CityAreaController>(CityAreaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
