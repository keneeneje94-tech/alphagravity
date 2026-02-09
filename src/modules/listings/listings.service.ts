import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Listing, ListingStatus } from './entities/listing.entity';
import { User } from '../../modules/users/entities/user.entity';

@Injectable()
export class ListingsService {
    constructor(
        @InjectRepository(Listing)
        private listingsRepository: Repository<Listing>,
    ) { }

    async create(user: User, data: Partial<Listing>): Promise<Listing> {
        if (data.location?.lat && data.location?.lng) {
            data.coordinates = {
                type: 'Point',
                coordinates: [data.location.lng, data.location.lat],
            };
        }
        const listing = this.listingsRepository.create({
            ...data,
            owner: user,
            status: ListingStatus.ACTIVE,
        });
        return this.listingsRepository.save(listing);
    }

    async findAll(): Promise<Listing[]> {
        return this.listingsRepository.find({
            order: { createdAt: 'DESC' },
            relations: ['owner'],
            take: 20, // Limit for MVP
        });
    }

    async findMyListings(userId: string): Promise<Listing[]> {
        return this.listingsRepository.find({
            where: { owner: { id: userId } },
            order: { createdAt: 'DESC' },
        });
    }
}
