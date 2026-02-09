
import * as dotenv from 'dotenv';
dotenv.config();

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { PaymentsService } from '../modules/payments/payments.service';
import { User, UserRole } from '../modules/users/entities/user.entity';
import { DataSource } from 'typeorm';

async function verifyPayments() {
    console.log('💳 Starting Payment/Escrow Verification...');

    // Create Context
    const app = await NestFactory.createApplicationContext(AppModule);
    const paymentsService = app.get(PaymentsService);
    const dataSource = app.get(DataSource);
    const userRepo = dataSource.getRepository(User);

    // 1. Setup Test Users
    // Reuse Emma or create new
    let payer = await userRepo.findOne({ where: { phoneHash: 'PAYER_TEST' } });
    if (!payer) {
        payer = userRepo.create({ phoneHash: 'PAYER_TEST', roles: [UserRole.SEEKER] });
        await userRepo.save(payer);
    }

    let payee = await userRepo.findOne({ where: { phoneHash: 'PAYEE_TEST' } });
    if (!payee) {
        payee = userRepo.create({ phoneHash: 'PAYEE_TEST', roles: [UserRole.PROVIDER] });
        await userRepo.save(payee);
    }

    console.log(`Payer Initial Balance: ${payer.walletBalance}`);
    console.log(`Payee Initial Balance: ${payee.walletBalance}`);

    // 2. Create Escrow (e.g. 5000 NGN)
    // In real flow, user pays via Paystack -> Webhook triggers createEscrow
    // Here we call service directly
    console.log('\n--- TEST 1: Creating Escrow (Hold 5000) ---');
    const escrow: any = await paymentsService.createEscrow(payer.id, payee.id, 5000);
    console.log(`Escrow Created: ${escrow.id} | Status: ${escrow.status}`);

    if (escrow.status === 'HELD') console.log('✅ PASS: Funds Held');
    else console.error('❌ FAIL: Funds not held');

    // 3. Release Funds
    console.log('\n--- TEST 2: Releasing Funds ---');
    await paymentsService.releaseEscrow(escrow.id);

    // Check Balances
    const updatedPayee = await userRepo.findOne({ where: { id: payee.id } });
    if (!updatedPayee) throw new Error('Payee not found');

    console.log(`Payee New Balance: ${updatedPayee.walletBalance}`);

    if (Number(updatedPayee.walletBalance) === Number(payee.walletBalance) + 5000) {
        console.log('✅ PASS: Payee Credited');
    } else {
        console.error('❌ FAIL: Payee balance incorrect');
    }

    await app.close();
    process.exit(0);
}

verifyPayments().catch(err => {
    console.error(err);
    process.exit(1);
});
