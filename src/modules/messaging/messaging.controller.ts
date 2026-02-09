import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { MessagingService } from './messaging.service';

@Controller('webhooks')
export class MessagingController {
    constructor(private readonly messagingService: MessagingService) { }

    @Post('whatsapp')
    async handleWhatsappWebhook(@Body() payload: any) {
        return this.messagingService.processWebhook(payload);
    }

    // Verification step for Meta Webhooks
    @Get('whatsapp')
    verifyWebhook(@Query() query: any) {
        const mode = query['hub.mode'];
        const token = query['hub.verify_token'];
        const challenge = query['hub.challenge'];

        if (mode && token) {
            if (mode === 'subscribe' && token === (process.env.WHATSAPP_VERIFY_TOKEN || 'my_verify_token')) {
                return challenge; // Return challenge directly as plain text/int
            }
        }
        return 'Forbidden';
    }
}
