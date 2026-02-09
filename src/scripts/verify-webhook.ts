
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { WhatsappController } from '../modules/messaging/whatsapp.controller';
import { Request, Response } from 'express';

// Mock Response Object
const createMockResponse = () => {
    const res: any = {};
    res.status = (code: number) => {
        res.statusCode = code;
        return res;
    };
    res.send = (body: any) => {
        res.body = body;
        return res;
    };
    return res;
};

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const controller = app.get(WhatsappController);

    console.log('📱 Verifying WhatsApp Webhook...\n');

    // Test 1: Verification Challenge (GET)
    console.log('1. Testing Host Webhook Verification (GET)...');
    const mockRes1 = createMockResponse();
    const challenge = '123456789';
    try {
        controller.verifyWebhook({
            'hub.mode': 'subscribe',
            'hub.verify_token': 'alphagravity_secret', // Match default in Controller
            'hub.challenge': challenge
        }, mockRes1);

        if (mockRes1.statusCode === 200 && mockRes1.body === challenge) {
            console.log('✅ Verification Passed!');
        } else {
            console.error('❌ Verification Failed:', mockRes1);
        }
    } catch (e) {
        console.error('❌ Verification Error:', e.message);
    }

    // Test 2: Inbound Message (POST)
    console.log('\n2. Testing Inbound Message (POST)...');
    const mockRes2 = createMockResponse();
    const mockPayload = {
        object: 'whatsapp_business_account',
        entry: [{
            changes: [{
                value: {
                    messages: [{
                        from: '2348012345678',
                        text: { body: 'I need a plumber' }
                    }]
                }
            }]
        }]
    };

    try {
        await controller.handleIncomingMessage(mockPayload, mockRes2);
        if (mockRes2.statusCode === 200) {
            console.log('✅ Message Handled (200 OK)');
        } else {
            console.error('❌ Message Handling Failed:', mockRes2);
        }
    } catch (e) {
        console.error('❌ Message Error:', e);
    }

    await app.close();
}

bootstrap();
