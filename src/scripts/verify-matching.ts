
import * as dotenv from 'dotenv';
dotenv.config();

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { MatchingService } from '../modules/matching/matching.service';
import { SearchQueryDto } from '../modules/matching/dto/search-query.dto';
import { ListingType } from '../modules/listings/entities/listing.entity';

async function verifyMatching() {
    console.log('🔍 Starting Matching Verification...');

    // Create Context
    const app = await NestFactory.createApplicationContext(AppModule);
    const matchingService = app.get(MatchingService);

    // Test Case 1: Search for "Plumber" in "Enugu" (Should find Emma)
    const query1: SearchQueryDto = {
        q: 'plumber',
        // Independence Layout coordinates (approx)
        lat: 6.435,
        lng: 7.510,
        radiusInKm: 10,
        type: ListingType.SERVICE_PROFILE
    };

    console.log('\n--- TEST 1: Searching for "Plumber" near Independence Layout ---');
    const results1 = await matchingService.search(query1);

    results1.forEach((res, index) => {
        console.log(`#${index + 1} Score: ${res.score} | Listing: ${res.listing.attributes.title} (${res.listing.owner.phoneHash})`);
        console.log(`    Distance Boost: ${res.score >= 50 ? 'HIGH' : 'LOW'}`);
    });

    if (results1.length > 0 && results1[0].listing.attributes.title.includes('Plumbing')) {
        console.log('✅ PASS: Found Plumber');
    } else {
        console.error('❌ FAIL: Plumber not found');
    }

    // Test Case 2: Out of Range
    const query2: SearchQueryDto = {
        q: 'plumber',
        lat: 40.7128, // New York
        lng: -74.0060,
        radiusInKm: 10
    };

    console.log('\n--- TEST 2: Searching for "Plumber" in New York (Should be empty) ---');
    const results2 = await matchingService.search(query2);
    if (results2.length === 0) {
        console.log('✅ PASS: No results (Distance Filter Working)');
    } else {
        console.error('❌ FAIL: Found results despite being 8000km away');
    }

    await app.close();
    process.exit(0);
}

verifyMatching().catch(err => {
    console.error(err);
    process.exit(1);
});
