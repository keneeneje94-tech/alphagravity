import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { User, UserRole } from '../users/entities/user.entity';

import { WhatsAppService } from '../messaging/whatsapp.service';

@Injectable()
export class IdentityService {

    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        @Inject(CACHE_MANAGER) private cacheManager: Cache,
        private readonly jwtService: JwtService,
        private readonly whatsAppService: WhatsAppService,
    ) { }

    async sendOtp(phoneNumber: string): Promise<{ message: string; debugCode?: string }> {
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        // Store in Redis with 10 min TTL (600 seconds) - make sure cache-manager is configured for seconds or ms depending on version
        // NestJS v5+ cache-manager usually uses ms if using newer versions, strictly check docs if possible. 
        // Assuming standard behavior of 'ttl' in registerAsync options.
        await this.cacheManager.set(`otp:${phoneNumber}`, code, 600 * 1000);

        console.log(`[OTP] Sending ${code} to ${phoneNumber}`);
        // Send via WhatsApp (Meta Cloud API)
        await this.whatsAppService.sendMessage(phoneNumber, `Your AlphaGravity verification code is: ${code}`);

        return { message: 'OTP sent successfully', debugCode: code };
    }

    async verifyOtp(phoneNumber: string, code: string): Promise<{ token: string; user: User }> {
        // Magic OTP for Local Dev Verification
        if (process.env.NODE_ENV === 'development' && code === '000000') {
            console.log('Using Magic OTP Bypass');
        } else {
            const storedCode = await this.cacheManager.get<string>(`otp:${phoneNumber}`);
            if (!storedCode || storedCode !== code) {
                throw new UnauthorizedException('Invalid or expired OTP');
            }
            await this.cacheManager.del(`otp:${phoneNumber}`);
        }

        // Find or Create User

        let user = await this.userRepository.findOne({ where: { phoneHash: phoneNumber } });

        if (!user) {
            user = this.userRepository.create({
                phoneHash: phoneNumber,
                roles: [UserRole.SEEKER],
                isVerified: false, // Default to false until ID upload
            });
            await this.userRepository.save(user);
        }

        const payload = { sub: user.id, roles: user.roles };
        const token = this.jwtService.sign(payload);

        return { token, user };
    }
}

