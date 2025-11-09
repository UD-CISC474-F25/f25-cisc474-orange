import { Test, TestingModule } from '@nestjs/testing';
import { UserClassesService } from './user-classes.service';

describe('UserClassesService', () => {
  let service: UserClassesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UserClassesService],
    }).compile();

    service = module.get<UserClassesService>(UserClassesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
