import { Injectable, OnModuleInit } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class AppService implements OnModuleInit {
  constructor(private dataSource: DataSource) { }

  getHello(): string {
    return 'AlphaGravity API v1.1 - PostGIS Active';
  }

  async onModuleInit() {
    if (process.env.DB_TYPE === 'sqlite') {
      console.log('Running in SQLite Mode (No PostGIS)');
      return;
    }
    try {
      await this.dataSource.query('CREATE EXTENSION IF NOT EXISTS postgis;');
      console.log('PostGIS extension enabled.');
    } catch (err) {
      console.warn('Failed to enable PostGIS. Make sure you are using a PostGIS-enabled image.', err.message);
    }
  }
}

