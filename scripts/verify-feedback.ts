import { Test, TestingModule } from '@nestjs/testing';
import { MessagingService } from '../src/modules/messaging/messaging.service';
import { WhatsAppService } from '../src/modules/messaging/whatsapp.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../src/modules/users/entities/user.entity';
import { BotSession, BotStep } from '../src/modules/messaging/entities/bot-session.entity';

// Mock Repository
class MockRepository {
    private store = new Map<string, any>();

    async findOne(options: any) {
        if (options.where.userPhone) {
            return this.store.get(options.where.userPhone) || null;
        }
        if (options.where.id) {
            return this.store.get(options.where.id) || null;
        }
        return null;
    }

    create(entity: any) {
        return entity;
    }

    async save(entity: any) {
        const key = entity.userPhone || entity.id;
        this.store.set(key, entity);
        return entity;
    }

    async delete(criteria: any) {
        if (typeof criteria === 'string') {
            this.store.delete(criteria);
        } else if (criteria.userPhone) {
            this.store.delete(criteria.userPhone);
        }
    }
}

async function runTest() {
    console.log('Setting up Test Module...');

    const mockBotSessionRepo = new MockRepository();
    const mockUserRepo = new MockRepository();

    // Seed a provider
    await mockUserRepo.save({ id: 'provider-123', trustScore: 0 });

    const module: TestingModule = await Test.createTestingModule({
        providers: [
            MessagingService,
            {
                provide: WhatsAppService,
                useValue: {
                    sendMessage: jest.fn().mockResolvedValue(true),
                },
            },
            {
                provide: getRepositoryToken(BotSession),
                useValue: mockBotSessionRepo,
            },
            {
                provide: getRepositoryToken(User),
                useValue: mockUserRepo,
            },
        ],
    }).compile();

    const messagingService = module.get<MessagingService>(MessagingService);
    const whatsappService = module.get<WhatsAppService>(WhatsAppService);

    const testPhone = '1234567890';
    const testInteractionId = 'int-123';
    const testProviderId = 'provider-123';

    console.log('1. Initiating Survey...');
    await messagingService.initiateSurvey(testPhone, testInteractionId, testProviderId);

    const session = await mockBotSessionRepo.findOne({ where: { userPhone: testPhone } });
    if (!session || session.step !== BotStep.HIRE_CONFIRMATION) {
        throw new Error('FAILED: Session not created or wrong step');
    }
    console.log('   SUCCESS: Session created.');

    console.log('2. Simulating "YES"...');
    await messagingService.processWebhook({
        from: testPhone,
        body: 'YES'
    });

    const sendSpy = whatsappService.sendMessage as any;
    if (sendSpy.calls.length === 0) {
        throw new Error('FAILED: sendMessage not called');
    }
    const lastCall = sendSpy.calls[sendSpy.calls.length - 1];
    // Check if message contains "rate"
    if (!lastCall[1].toLowerCase().includes('rate')) {
        throw new Error(`FAILED: Message did not ask for rating. Got: ${lastCall[1]}`);
    }

    const sessionRate = await mockBotSessionRepo.findOne({ where: { userPhone: testPhone } });
    if (!sessionRate || sessionRate.step !== BotStep.RATING) {
        throw new Error('FAILED: Session did not move to RATING');
    }
    console.log('   SUCCESS: Session moved to RATING.');

    console.log('3. Simulating Rating "5"...');
    await messagingService.processWebhook({
        from: testPhone,
        body: '5'
    });

    const sessionFinal = await mockBotSessionRepo.findOne({ where: { userPhone: testPhone } });
    if (sessionFinal) {
        throw new Error('FAILED: Session should be deleted');
    }

    const provider = await mockUserRepo.findOne({ where: { id: testProviderId } });
    if (provider.trustScore !== 5) {
        throw new Error(`FAILED: Provider trust score not updated. Got ${provider.trustScore}`);
    }
    console.log('   SUCCESS: Flow complete, Trust Score updated.');
}

const jest = {
    fn: () => {
        const mock = (...args: any[]) => {
            mock.calls.push(args);
            return Promise.resolve(true);
        };
        mock.calls = [] as any[];
        mock.mockResolvedValue = (val: any) => mock;
        return mock;
    }
};

runTest().catch(err => {
    console.error(err);
    process.exit(1);
});
