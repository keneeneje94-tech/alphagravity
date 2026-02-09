
import * as dotenv from 'dotenv';
dotenv.config();

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { User, UserRole } from '../modules/users/entities/user.entity';

import { Profile } from '../modules/profiles/entities/profile.entity';
import { Listing, ListingType, ListingStatus } from '../modules/listings/entities/listing.entity';
import { DataSource } from 'typeorm';

async function bootstrap() {
    console.log('🌱 Starting Seed...');

    // Create Application Context (No Web Server)
    const app = await NestFactory.createApplicationContext(AppModule);
    const dataSource = app.get(DataSource);
    const userRepository = dataSource.getRepository(User);
    const profileRepository = dataSource.getRepository(Profile);
    const listingRepository = dataSource.getRepository(Listing);

    // 1. Clear Data
    console.log('Cleaning old data...');
    // Order matters due to foreign keys
    await listingRepository.clear();
    await profileRepository.clear();
    await userRepository.clear();


    // 2. Create Users
    console.log('Creating users...');

    // Seeker (Standard User)
    const seeker = userRepository.create({
        phoneHash: '08012345678', // Use this with magic 000000 OTP
        roles: [UserRole.SEEKER],
        isVerified: true
    });
    await userRepository.save(seeker);

    // Provider (Service Pro)
    const provider = userRepository.create({
        phoneHash: '09087654321',
        roles: [UserRole.PROVIDER, UserRole.SEEKER],
        isVerified: true
    });
    await userRepository.save(provider);

    // 3. Create Profile for Provider
    const profile = profileRepository.create({
        user: provider,
        fullName: 'Emmanuel Okeke',
        displayName: 'Emma the Plumber',
        bio: 'Professional plumbing services with 10 years experience.',
        skills: ['plumbing', 'handling', 'repairs'],
        hourlyRate: 5000,
        location: {
            address: '12 Independence Layout',
            city: 'Enugu',
            zone: 'Independence Layout'
        },
        isAvailable: true
    });
    await profileRepository.save(profile);

    // 4. Create Listings
    console.log('Creating listings...');

    // Service Listing
    await listingRepository.save({
        owner: provider,
        type: ListingType.SERVICE_PROFILE,
        status: ListingStatus.ACTIVE,
        attributes: {
            title: 'Expert Plumbing Repairs',
            description: 'I fix leaks, heaters, and pipe installations.',
            pricing: '5000 per hour'
        },
        location: {
            address: 'Enugu Metropolis',
            city: 'Enugu'
        }
    });

    // Rental Listing
    await listingRepository.save({
        owner: provider, // same owner for demo
        type: ListingType.RENTAL_UNIT,
        status: ListingStatus.ACTIVE,
        attributes: {
            title: '2 Bedroom Flat',
            description: 'Spacious apartment near WHIMPY.',
            price: 800000,
            period: 'yearly'
        },
        location: {
            address: 'New Haven, Enugu',
            city: 'Enugu'
        }
    });

    console.log('✅ Seeding Complete!');
    await app.close();
    process.exit(0);
}

bootstrap().catch(err => {
    console.error('Seeding failed', err);
    process.exit(1);
});
