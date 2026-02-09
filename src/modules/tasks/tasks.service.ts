import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InteractionsService } from '../interactions/interactions.service';
import { MessagingService } from '../messaging/messaging.service';

@Injectable()
export class TasksService {
    private readonly logger = new Logger(TasksService.name);

    constructor(
        private readonly interactionsService: InteractionsService,
        private readonly messagingService: MessagingService,
    ) { }

    @Cron(CronExpression.EVERY_MINUTE)
    // PROD TODO: Use a less frequent interval (e.g., CronExpression.EVERY_10_MINUTES)
    // or configurable via process.env.CRON_INTERVAL

    async handleFollowUps() {
        this.logger.debug('Running Follow-Up Cron Job...');

        const pendingInteractions = await this.interactionsService.findPendingFollowUps();
        this.logger.log(`Found ${pendingInteractions.length} pending interactions needing follow-up.`);

        for (const interaction of pendingInteractions) {
            if (!interaction.seeker.phoneHash) continue;

            const providerId = interaction.listing.owner?.id;
            if (!providerId) continue; // Need owner ID to update trust score

            // 1. Initiate Survey in Messaging
            await this.messagingService.initiateSurvey(
                interaction.seeker.phoneHash,
                interaction.id,
                providerId // Passed to bot state for trust update later
            );

            // 2. Mark as Sent
            await this.interactionsService.markFollowUpSent(interaction.id);
        }
    }
}
