
import * as dotenv from 'dotenv';
dotenv.config();

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { InteractionsService } from '../modules/interactions/interactions.service';

async function verifyBot() {
    console.log('🤖 Starting Bot Verification...');

    // Create Context
    const app = await NestFactory.createApplicationContext(AppModule);
    const interactionsService = app.get(InteractionsService);

    // Test 1: Greeting
    console.log('\n--- TEST 1: Greeting ---');
    const reply1 = await interactionsService.handleUserMessage('user123', 'Hello bot');
    console.log('Bot:', reply1);
    if (reply1.includes('AlphaGravity Bot')) console.log('✅ PASS');
    else console.error('❌ FAIL');

    // Test 2: Search Intent
    console.log('\n--- TEST 2: Search (Plumber in Enugu) ---');
    // Note: Assuming seed data exists (Emma the Plumber)
    const reply2 = await interactionsService.handleUserMessage('user123', 'I need a plumber in Enugu');
    console.log('Bot:', reply2);

    if (reply2.includes('Found') && reply2.includes('Plumbing')) console.log('✅ PASS');
    else console.error('❌ FAIL');

    // Test 3: Unknown
    console.log('\n--- TEST 3: Unknown Garbage ---');
    const reply3 = await interactionsService.handleUserMessage('user123', 'Kjsdf kjsdf');
    console.log('Bot:', reply3);
    if (reply3.includes("didn't quite catch that")) console.log('✅ PASS');
    else console.error('❌ FAIL');

    await app.close();
    process.exit(0);
}

verifyBot().catch(err => {
    console.error(err);
    process.exit(1);
});
