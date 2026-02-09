import { Controller, Post, Body, Req, Headers, UnauthorizedException, Logger } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { createHmac } from 'crypto';

@Controller('payments')
export class PaymentsController {
    private readonly logger = new Logger(PaymentsController.name);

    constructor(private readonly paymentsService: PaymentsService) { }

    @Post('initialize')
    async initialize(@Body() body: { email: string; amount: number; metadata: any }) {
        return this.paymentsService.initializeTransaction(body.email, body.amount, body.metadata);
    }

    @Post('webhook')
    async handleWebhook(@Req() req: any, @Headers('x-paystack-signature') signature: string) {
        const paystackSecret = process.env.PAYSTACK_SECRET_KEY;

        if (!paystackSecret) {
            this.logger.warn('Mocking Webhook - No Secret Key');
            return { status: 'mocked' };
        }

        const hash = createHmac('sha512', paystackSecret)
            .update(JSON.stringify(req.body))
            .digest('hex');

        if (hash !== signature) {
            throw new UnauthorizedException('Invalid signature');
        }

        const event = req.body;
        if (event.event === 'charge.success') {
            await this.paymentsService.processSuccessfulPayment(event.data.metadata);
        }

        return { status: 'ok' };
    }
}
