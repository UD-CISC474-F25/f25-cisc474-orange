import { Test, TestingModule } from '@nestjs/testing';
import { UserClassesController } from './user-classes.controller';

describe('UserClassesController', () => {
  let controller: UserClassesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserClassesController],
    }).compile();

    controller = module.get<UserClassesController>(UserClassesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
