import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Interaction, InteractionType, InteractionStatus } from './entities/interaction.entity';
import { User } from '../../modules/users/entities/user.entity';
import { Listing } from '../../modules/listings/entities/listing.entity';
import { NlpService } from '../nlp/nlp.service';
import { MatchingService } from '../matching/matching.service';

@Injectable()
export class InteractionsService {
    constructor(
        @InjectRepository(Interaction)
        private interactionsRepository: Repository<Interaction>,
        @InjectRepository(Listing)
        private listingsRepository: Repository<Listing>,
        private readonly nlpService: NlpService,
        private readonly matchingService: MatchingService,
    ) { }


    // ... existing methods ...

    /**
     * The "Brain" of the Bot
     * Decides what to do based on user text.
     */
    async handleUserMessage(userId: string, text: string): Promise<string> {
        // 1. Analyze Intent
        const nlpResult = await this.nlpService.analyze(text);

        console.log(`[BotBrain] User: ${userId} | Text: "${text}" | Intent: ${nlpResult.intent}`);

        // 2. Dispatch
        switch (nlpResult.intent) {
            case 'GREETING':
                return "Hello! I am AlphaGravity Bot. 🤖\nTell me what you need, e.g., 'I need a plumber in Enugu' or 'Find me a 2 bedroom flat'.";

            case 'SEARCH':
                return this.handleSearchIntent(nlpResult);

            case 'PROVIDE_LOCATION':
                return `Okay, I noted you are in ${nlpResult.entities.location}. What do you need there?`;

            default:
                return "I didn't quite catch that. Try saying 'I need a plumber'.";
        }
    }

    private async handleSearchIntent(nlp: import('../nlp/nlp.service').NlpResult): Promise<string> {
        const { category, location } = nlp.entities;

        if (!category) {
            return "What are you looking for? (e.g. Plumber, Carpenter, Flat)";
        }

        // Call Matching Engine
        // TODO: Map string categories to Enums if needed, or rely on keyword search
        const results = await this.matchingService.search({
            q: category,
            type: undefined, // Search all types for now
            // Mock Location if not provided (MVP assumption: Center of Enugu)
            lat: location ? 6.435 : undefined,
            lng: location ? 7.510 : undefined,
            radiusInKm: 10
        });

        if (results.length === 0) {
            return `I couldn't find any ${category}${location ? ` in ${location}` : ''}. 😔\nTry a broader search?`;
        }

        // Format Top 3 Results
        const top3 = results.slice(0, 3);
        let reply = `Found ${results.length} results for "${category}":\n`;

        top3.forEach((item, index) => {
            const listing = item.listing;
            const title = listing.attributes?.title || listing.type;
            const price = listing.attributes?.price || listing.attributes?.pricing || 'N/A';
            const ownerPhone = listing.owner?.phoneHash || 'Contact Support'; // In prod, generate generic contact link

            reply += `\n${index + 1}. *${title}*\n   💰 ${price}\n   📱 https://wa.me/${ownerPhone}\n`;
        });

        if (results.length > 3) {
            reply += `\n...and ${results.length - 3} more. Check the app for details!`;
        }

        return reply;
    }

    // ... existing LOG INTERACTION ...
    async logInteraction(seeker: User, listingId: string, type: InteractionType) {

        const listing = await this.listingsRepository.findOne({
            where: { id: listingId },
            relations: ['owner', 'owner.profile']
        });

        if (!listing) {
            throw new Error('Listing not found');
        }

        const interaction = this.interactionsRepository.create({
            seeker,
            listing,
            type,
            status: InteractionStatus.INITIATED,
            metadata: { followUpSent: false },
        });

        await this.interactionsRepository.save(interaction);

        // Generate Redirect URL (WhatsApp)
        // Assuming owner.phoneHash is the phone number for MVP
        const ownerPhone = listing.owner.phoneHash;
        const message = `Hello, I saw your listing for ${listing.attributes?.title || listing.type} on AlphaGravity.`;
        const whatsappUrl = `https://wa.me/${ownerPhone}?text=${encodeURIComponent(message)}`;

        return { interaction, redirectUrl: whatsappUrl };
    }

    async findPendingFollowUps(): Promise<Interaction[]> {
        // Rules:
        // 1. Status is INITIATED
        // 2. Created > 24 hours ago (For demo/testing, let's use > 1 minute or configurable)
        // 3. metadata.followUpSent is false/null

        const cutoffTime = new Date();
        // Configurable lookback: Default to 24 hours in prod, but for now we keep it short for demos
        // Ideally: this.configService.get('FOLLOW_UP_DELAY_MS')
        const delayMs = process.env.FOLLOW_UP_DELAY_MS ? parseInt(process.env.FOLLOW_UP_DELAY_MS) : 60 * 1000; // Default 1 min for demo
        cutoffTime.setTime(cutoffTime.getTime() - delayMs);

        // We want interactions created BEFORE the cutoff (older than delay)


        return this.interactionsRepository
            .createQueryBuilder('interaction')
            .leftJoinAndSelect('interaction.seeker', 'seeker')
            .leftJoinAndSelect('interaction.listing', 'listing')
            .where('interaction.status = :status', { status: InteractionStatus.INITIATED })
            .andWhere("interaction.metadata->>'followUpSent' = :sent", { sent: 'false' })
            .andWhere('interaction.createdAt < :cutoff', { cutoff: cutoffTime })

            .getMany();
    }

    async markFollowUpSent(interactionId: string) {
        const interaction = await this.interactionsRepository.findOne({ where: { id: interactionId } });
        if (interaction) {
            interaction.metadata = { ...interaction.metadata, followUpSent: true };
            await this.interactionsRepository.save(interaction);
        }
    }
}
