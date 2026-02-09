import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class WhatsAppService {
    private readonly logger = new Logger(WhatsAppService.name);
    private readonly token = process.env.WHATSAPP_TOKEN;
    private readonly phoneId = process.env.WHATSAPP_PHONE_ID;
    private readonly baseUrl = `https://graph.facebook.com/v17.0`;

    async sendMessage(to: string, message: string) {
        if (!this.token || !this.phoneId) {
            this.logger.warn(`Missing WHATSAPP_TOKEN or WHATSAPP_PHONE_ID. Mocking send to ${to}: "${message}"`);
            return;
        }

        try {
            const url = `${this.baseUrl}/${this.phoneId}/messages`;
            const payload = {
                messaging_product: 'whatsapp',
                to: to,
                type: 'text',
                text: { body: message },
            };

            await axios.post(url, payload, {
                headers: { Authorization: `Bearer ${this.token}` },
            });

            this.logger.log(`Sent WhatsApp message to ${to}`);
        } catch (error) {
            this.logger.error(`Failed to send WhatsApp message to ${to}`, error.response?.data || error.message);
        }
    }

    async sendTemplate(to: string, templateName: string, languageCode = 'en_US') {
        // Implement for OTPs if using approved templates
        if (!this.token || !this.phoneId) {
            this.logger.warn(`Missing Keys. Mocking Template ${templateName} to ${to}`);
            return;
        }
        // ... implementation similar to sendMessage
    }
}
