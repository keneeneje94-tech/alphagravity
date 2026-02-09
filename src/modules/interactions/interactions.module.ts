import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InteractionsService } from './interactions.service';
import { InteractionsController } from './interactions.controller';
import { Interaction } from './entities/interaction.entity';
import { Listing } from '../../modules/listings/entities/listing.entity';
import { NlpModule } from '../nlp/nlp.module';
import { MatchingModule } from '../matching/matching.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Interaction, Listing]),
        NlpModule, // Access to NLP
        MatchingModule, // Access to Search
    ],
    controllers: [InteractionsController],
    providers: [InteractionsService],
    exports: [InteractionsService], // Export so MessagingService can use it
})
export class InteractionsModule { }
