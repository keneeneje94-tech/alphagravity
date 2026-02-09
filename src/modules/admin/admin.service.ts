import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Listing } from '../listings/entities/listing.entity';
import { Interaction } from '../interactions/entities/interaction.entity';

@Injectable()
export class AdminService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        @InjectRepository(Listing)
        private listingRepository: Repository<Listing>,
        @InjectRepository(Interaction)
        private interactionRepository: Repository<Interaction>,
    ) { }

    async getStats() {
        const totalUsers = await this.userRepository.count();
        const verifiedUsers = await this.userRepository.count({ where: { isVerified: true } });
        const totalListings = await this.listingRepository.count();
        const totalInteractions = await this.interactionRepository.count();

        return {
            users: { total: totalUsers, verified: verifiedUsers },
            listings: { total: totalListings },
            interactions: { total: totalInteractions },
        };
    }

    async findAllUsers() {
        return this.userRepository.find({
            order: { createdAt: 'DESC' },
            take: 50, // Limit for MVP
        });
    }

    async verifyUser(id: string) {
        const user = await this.userRepository.findOne({ where: { id } });
        if (!user) throw new NotFoundException('User not found');

        user.isVerified = true;
        return this.userRepository.save(user);
    }
}
