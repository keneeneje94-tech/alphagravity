import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { BotSession, BotStep } from './entities/bot-session.entity';
import { WhatsAppService } from './whatsapp.service';

@Injectable()
export class MessagingService {
    private readonly logger = new Logger(MessagingService.name);

    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        @InjectRepository(BotSession)
        private botSessionRepository: Repository<BotSession>,
        private readonly whatsAppService: WhatsAppService,
    ) { }


    // Called by Cron Job
    async initiateSurvey(userPhone: string, interactionId: string, providerId: string) {
        let session = await this.botSessionRepository.findOne({ where: { userPhone } });
        if (!session) {
            session = this.botSessionRepository.create({ userPhone });
        }

        session.interactionId = interactionId;
        session.providerId = providerId;
        session.step = BotStep.HIRE_CONFIRMATION;

        await this.botSessionRepository.save(session);

        const msg = "Did you hire the provider? (Reply YES/NO)";
        await this.whatsAppService.sendMessage(userPhone, msg);
        this.logger.log(`[WhatsApp Bot] SENT to ${userPhone}: "${msg}"`);
    }


    async processWebhook(payload: any) {
        // Abstract Extraction
        const from = payload.from || payload?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.from;
        const body = payload.body || payload?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.text?.body;

        if (!from || !body) return { status: 'ignored' };

        const cleanBody = body.trim().toUpperCase();
        // Check for existing session
        const session = await this.botSessionRepository.findOne({ where: { userPhone: from } });

        this.logger.log(`[WhatsApp Bot] RECV from ${from}: ${cleanBody}`);

        if (!session) {
            // Default Auto-Reply or Ignore
            return { status: 'no_state' };
        }

        // State Machine Logic
        if (session.step === BotStep.HIRE_CONFIRMATION) {
            if (['YES', 'Y'].includes(cleanBody)) {
                // Move to Rating
                session.step = BotStep.RATING;
                await this.botSessionRepository.save(session);

                const msg = "Great! Please rate them 1-5.";
                await this.whatsAppService.sendMessage(from, msg);
                this.logger.log(`[WhatsApp Bot] SENT to ${from}: "${msg}"`);
            } else if (['NO', 'N'].includes(cleanBody)) {
                // End
                await this.botSessionRepository.delete(from);
                const msg = "Thanks for the feedback.";
                await this.whatsAppService.sendMessage(from, msg);
                this.logger.log(`[WhatsApp Bot] SENT to ${from}: "${msg}"`);
            } else {
                const msg = "Please reply YES or NO.";
                await this.whatsAppService.sendMessage(from, msg);
                this.logger.log(`[WhatsApp Bot] SENT to ${from}: "${msg}"`);
            }
        } else if (session.step === BotStep.RATING) {
            const rating = parseInt(cleanBody);
            if (!isNaN(rating) && rating >= 1 && rating <= 5) {
                // Update Trust Score
                await this.updateProviderTrust(session.providerId, rating);
                await this.botSessionRepository.delete(from);

                const msg = "Thank you! Rating recorded.";
                await this.whatsAppService.sendMessage(from, msg);
                this.logger.log(`[WhatsApp Bot] SENT to ${from}: "${msg}"`);
            } else {
                const msg = "Please reply with a number 1-5.";
                await this.whatsAppService.sendMessage(from, msg);
                this.logger.log(`[WhatsApp Bot] SENT to ${from}: "${msg}"`);
            }
        }

        return { status: 'processed' };
    }


    private async updateProviderTrust(providerId: string, newRating: number) {
        // Simple Average Algorithm
        const provider = await this.userRepository.findOne({ where: { id: providerId } });
        if (!provider) return;

        // For MVP, treating trustScore as a running average. 
        const currentScore = provider.trustScore || 0;
        const newScore = currentScore === 0 ? newRating : (currentScore + newRating) / 2;

        provider.trustScore = Math.round(newScore * 10) / 10; // Round to 1 decimal
        await this.userRepository.save(provider);
        this.logger.log(`[Trust Engine] User ${providerId} score updated: ${currentScore} -> ${provider.trustScore}`);
    }
}
