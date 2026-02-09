import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Listing } from '../listings/entities/listing.entity';
import { MatchingController } from './matching.controller';
import { MatchingService } from './matching.service';

@Module({
    imports: [TypeOrmModule.forFeature([Listing])],
    controllers: [MatchingController],
    providers: [MatchingService],
    exports: [MatchingService],
})
export class MatchingModule { }

