import { Test, TestingModule } from '@nestjs/testing';
import { AdminService } from './admin.service';

describe('AdminService', () => {
  let service: AdminService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        {
          provide: 'UserRepository',
          useValue: { count: jest.fn(), find: jest.fn(), findOne: jest.fn() },
        },
        {
          provide: 'ListingRepository',
          useValue: { count: jest.fn() },
        },
        {
          provide: 'InteractionRepository',
          useValue: { count: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<AdminService>(AdminService);
  });


  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
