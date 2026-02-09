import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';


describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        {
          provide: DataSource,
          useValue: { query: jest.fn() },
        }
      ],

    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return "AlphaGravity API v1.1 - PostGIS Active"', () => {
      expect(appController.getHello()).toBe('AlphaGravity API v1.1 - PostGIS Active');
    });
  });

});
