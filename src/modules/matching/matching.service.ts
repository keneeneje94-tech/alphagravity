import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Listing, ListingStatus } from '../../modules/listings/entities/listing.entity';
import { Profile } from '../../modules/profiles/entities/profile.entity';
import { SearchQueryDto } from './dto/search-query.dto';


@Injectable()
export class MatchingService {
    constructor(
        @InjectRepository(Listing)
        private listingsRepository: Repository<Listing>,
    ) { }

    async search(query: SearchQueryDto) {
        // Dual-Mode Strategy
        const isPostgres = process.env.DB_TYPE !== 'sqlite';

        let results: Listing[] = [];

        if (isPostgres) {
            results = await this.searchPostgres(query);
        } else {
            results = await this.searchLocal(query);
        }

        // Common Scoring & Ranking (Unified Logic)
        return results
            .map(listing => {
                const score = this.calculateScore(listing, query);
                return { listing, score };
            })
            .sort((a, b) => b.score - a.score); // Descending score
    }

    /**
     * PRODUCTION: Efficient Database Querying
     * Uses PostGIS and JSONB operators.
     */
    private async searchPostgres(query: SearchQueryDto): Promise<Listing[]> {
        const { type, lat, lng, radiusInKm = 10, q } = query;
        const qb = this.listingsRepository.createQueryBuilder('listing')
            .leftJoinAndSelect('listing.owner', 'owner')
            // Join Profile via User to search name/skills
            // Note: Assuming One-to-One relation is set up or we join manually
            .leftJoinAndSelect(Profile, 'profile', 'profile.userId = owner.id')
            .where('listing.status = :status', { status: ListingStatus.ACTIVE });

        if (type) {
            qb.andWhere('listing.type = :type', { type });
        }

        // PostGIS Proximity Search
        if (lat && lng) {
            qb.andWhere(
                'ST_DWithin(listing.coordinates, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography, :radius)',
                { lng, lat, radius: radiusInKm * 1000 },
            );
        }

        // Keyword Search (JSONB & Text)
        if (q) {
            qb.andWhere(
                "(listing.attributes::text ILIKE :q OR profile.fullName ILIKE :q OR profile.skills::text ILIKE :q)",
                { q: `%${q}%` }
            );
        }

        return qb.take(50).getMany();
    }

    /**
     * LOCAL DEV: In-Memory Filtering
     * Fetches all active listings and filters in JS.
     * Slow for prod, perfect for 10 items in local.db.
     */
    private async searchLocal(query: SearchQueryDto): Promise<Listing[]> {
        const { type, lat, lng, radiusInKm = 10, q } = query;

        // 1. Fetch Candidates (Basic Filtering)
        const qb = this.listingsRepository.createQueryBuilder('listing')
            .leftJoinAndSelect('listing.owner', 'owner')
            .leftJoinAndSelect(Profile, 'profile', 'profile.userId = owner.id')
            .where('listing.status = :status', { status: ListingStatus.ACTIVE });



        if (type) {
            qb.andWhere('listing.type = :type', { type });
        }

        const candidates = await qb.getMany();

        // 2. JS Filtering
        return candidates.filter(listing => {
            // A. Geo Filter
            if (lat && lng && listing.location) {
                const dist = this.getDistanceFromLatLonInKm(lat, lng, listing.location.lat, listing.location.lng);
                if (dist > radiusInKm) return false;
            }

            // B. Keyword Filter
            if (q) {
                const term = q.toLowerCase();
                const attrText = JSON.stringify(listing.attributes).toLowerCase();
                // We need to fetch profile from relation if possible, or just skip profile search in local if complexity is high
                // For now, simple attribute search
                if (!attrText.includes(term)) return false;
            }

            return true;
        });
    }

    private calculateScore(listing: Listing, query: SearchQueryDto): number {
        let score = 10; // Base Score

        // 1. Verified Owner Trust Boost
        if (listing.owner?.isVerified) {
            score += 20;
        }

        // 2. Keyword Relevance (Simple)
        if (query.q && JSON.stringify(listing.attributes).toLowerCase().includes(query.q.toLowerCase())) {
            score += 30;
        }

        // 3. Distance Decay (Closer is better)
        if (query.lat && query.lng && listing.location?.lat) {
            const dist = this.getDistanceFromLatLonInKm(query.lat, query.lng, listing.location.lat, listing.location.lng);
            if (dist < 1) score += 50;       // Walking distance
            else if (dist < 5) score += 20;  // Neighbourhood
            else if (dist < 10) score += 5;  // City range
        }

        // 4. Paid Boost (Mocked)
        if (listing.boostUntil && new Date(listing.boostUntil) > new Date()) {
            score += 100;
        }

        return score;
    }

    private getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
        const R = 6371; // Radius of the earth in km
        const dLat = this.deg2rad(lat2 - lat1);
        const dLon = this.deg2rad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2)
            ;
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const d = R * c; // Distance in km
        return d;
    }

    private deg2rad(deg) {
        return deg * (Math.PI / 180)
    }
}

