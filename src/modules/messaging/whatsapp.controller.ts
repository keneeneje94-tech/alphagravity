import { Controller, Get, Post, Body, Query, Res, HttpStatus, Logger, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { MessagingService } from './messaging.service';

@Controller('webhook')
export class WhatsappController {
    private readonly logger = new Logger(WhatsappController.name);

    constructor(
        private readonly configService: ConfigService,
        private readonly messagingService: MessagingService,
    ) { }

    /**
     * Meta verification challenge (GET)
     * Used when setting up the Webhook in Meta Dashboard
     */
    @Get()
    verifyWebhook(@Query() query: any, @Res() res: Response) {
        const mode = query['hub.mode'];
        const token = query['hub.verify_token'];
        const challenge = query['hub.challenge'];

        const myVerifyToken = this.configService.get<string>('WHATSAPP_VERIFY_TOKEN') || 'alphagravity_secret';

        if (mode && token) {
            if (mode === 'subscribe' && token === myVerifyToken) {
                this.logger.log('WEBHOOK_VERIFIED');
                return res.status(HttpStatus.OK).send(challenge);
            } else {
                this.logger.error('WEBHOOK_VERIFICATION_FAILED');
                throw new ForbiddenException();
            }
        }

        return res.status(HttpStatus.BAD_REQUEST).send('Missing query params');
    }

    /**
     * Inbound Messages (POST)
     */
    @Post()
    async handleIncomingMessage(@Body() body: any, @Res() res: Response) {
        // Log raw body for debugging (except in production with high volume)
        // this.logger.debug(JSON.stringify(body));

        if (body.object) {
            if (
                body.entry &&
                body.entry[0].changes &&
                body.entry[0].changes[0] &&
                body.entry[0].changes[0].value.messages &&
                body.entry[0].changes[0].value.messages[0]
            ) {
                // We have a message
                await this.messagingService.processWebhook(body);
            }

            // Always return 200 OK to Meta, otherwise they retry/disable webhook
            return res.status(HttpStatus.OK).send('EVENT_RECEIVED');
        }

        return res.status(HttpStatus.NOT_FOUND).send();
    }
}
