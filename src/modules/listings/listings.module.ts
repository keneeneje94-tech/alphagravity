import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Listing } from './entities/listing.entity';
import { ListingsController } from './listings.controller';
import { ListingsService } from './listings.service';
import { UploadsController } from './uploads.controller';
import { S3Service } from './s3.service';

@Module({
    imports: [TypeOrmModule.forFeature([Listing])],
    controllers: [ListingsController, UploadsController],
    providers: [ListingsService, S3Service],
    exports: [TypeOrmModule, ListingsService],
})
export class ListingsModule { }
