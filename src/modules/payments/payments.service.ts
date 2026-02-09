import { Injectable, Logger, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import axios from 'axios';
import { User } from '../users/entities/user.entity';
import { Listing } from '../listings/entities/listing.entity';

@Injectable()
export class PaymentsService {
    private readonly logger = new Logger(PaymentsService.name);
    private readonly paystackSecret = process.env.PAYSTACK_SECRET_KEY;
    private readonly baseUrl = 'https://api.paystack.co';

    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        @InjectRepository(Listing)
        private listingsRepository: Repository<Listing>,
        private dataSource: DataSource,
    ) { }

    async initializeTransaction(email: string, amount: number, metadata: any) {
        if (!this.paystackSecret) {
            this.logger.warn('PAYSTACK_SECRET_KEY not found. Mocking payment initialization.');
            return {
                authorization_url: 'https://checkout.paystack.com/mock-redirect',
                reference: `mock_ref_${Date.now()}`,
            };
        }

        try {
            const response = await axios.post(
                `${this.baseUrl}/transaction/initialize`,
                {
                    email,
                    amount: amount * 100, // Paystack uses kobo
                    metadata,
                },
                {
                    headers: {
                        Authorization: `Bearer ${this.paystackSecret}`,
                        'Content-Type': 'application/json',
                    },
                }
            );
            return response.data.data;
        } catch (error) {
            this.logger.error('Paystack Initialization Error', error.response?.data || error.message);
            throw new InternalServerErrorException('Payment system temporarily unavailable');
        }
    }

    async verifyTransaction(reference: string) {
        if (!this.paystackSecret) {
            this.logger.warn(`Mock verifying reference: ${reference}`);
            return true;
        }

        try {
            const response = await axios.get(`${this.baseUrl}/transaction/verify/${reference}`, {
                headers: { Authorization: `Bearer ${this.paystackSecret}` },
            });

            const data = response.data.data;
            if (data.status === 'success') {
                await this.processSuccessfulPayment(data.metadata);
                return true;
            }
            return false;
        } catch (error) {
            this.logger.error('Paystack Verification Error', error.response?.data || error.message);
            return false;
        }
    }

    async processSuccessfulPayment(metadata: any) {
        const { type, userId, listingId, durationDays } = metadata;

        await this.dataSource.transaction(async (manager) => {
            if (type === 'VERIFICATION_BADGE') {
                const user = await manager.findOne(User, { where: { id: userId } });
                if (user) {
                    user.isVerified = true;
                    // For MVP, set verifiedUntil to 1 year from now
                    const expiry = new Date();
                    expiry.setFullYear(expiry.getFullYear() + 1);
                    user.verifiedUntil = expiry;
                    await manager.save(user);
                    this.logger.log(`Verified Badge granted to user: ${userId}`);
                }
            } else if (type === 'LISTING_BOOST') {
                const listing = await manager.findOne(Listing, { where: { id: listingId } });
                if (listing) {
                    const expiry = new Date();
                    expiry.setHours(expiry.getHours() + (durationDays || 1) * 24);
                    listing.boostUntil = expiry;
                    await manager.save(listing);
                    this.logger.log(`Listing Boost granted to listing: ${listingId}`);
                }
            }
        });
    }

    // --- ESCROW LOGIC ---


    async createEscrow(payerId: string, payeeId: string, amount: number, interactionId?: string) {
        // 1. Transactional creation
        return await this.dataSource.transaction(async (manager) => {
            const payer = await manager.findOne(User, { where: { id: payerId } });

            const escrow: any = manager.create('EscrowTransaction', {
                amount,
                payer: { id: payerId },
                payee: { id: payeeId },
                interaction: interactionId ? { id: interactionId } : null,
                status: 'HELD'
            });


            await manager.save(escrow);
            this.logger.log(`Escrow created: ${escrow.id} holding NGN${amount}`);
            return escrow;
        });
    }

    async releaseEscrow(escrowId: string) {
        return await this.dataSource.transaction(async (manager) => {
            const escrow: any = await manager.findOne('EscrowTransaction', {
                where: { id: escrowId },
                relations: ['payee']
            });

            if (!escrow || escrow.status !== 'HELD') {
                throw new Error('Invalid escrow transaction');
            }

            // 1. Update Escrow Status
            escrow.status = 'RELEASED';
            escrow.releasedAt = new Date();
            await manager.save(escrow);

            // 2. Credit Payee Wallet
            if (!escrow.payee) throw new Error('Payee not found in transaction');
            const payee = await manager.findOne(User, { where: { id: escrow.payee.id } });

            if (payee) {
                payee.walletBalance = Number(payee.walletBalance) + Number(escrow.amount);
                await manager.save(payee);
            }

            this.logger.log(`Escrow ${escrowId} released. Payee credited.`);
            return escrow;
        });
    }

    async refundEscrow(escrowId: string) {
        return await this.dataSource.transaction(async (manager) => {
            const escrow: any = await manager.findOne('EscrowTransaction', {
                where: { id: escrowId },
                relations: ['payer']
            });

            if (!escrow || escrow.status !== 'HELD') {
                throw new Error('Invalid escrow transaction');
            }

            escrow.status = 'REFUNDED';
            await manager.save(escrow);

            // Credit Payer
            if (!escrow.payer) throw new Error('Payer not found in transaction');
            const payer = await manager.findOne(User, { where: { id: escrow.payer.id } });

            if (payer) {
                payer.walletBalance = Number(payer.walletBalance) + Number(escrow.amount);
                await manager.save(payer);
            }

            this.logger.log(`Escrow ${escrowId} refunded to payer.`);
            return escrow;
        });
    }
}
