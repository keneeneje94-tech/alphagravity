import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum ListingType {
    SERVICE_PROFILE = 'SERVICE_PROFILE',
    RENTAL_UNIT = 'RENTAL_UNIT',
    JOB_OPENING = 'JOB_OPENING',
    GIG_APPLICATION = 'GIG_APPLICATION',
}

export enum ListingStatus {
    ACTIVE = 'ACTIVE',
    PAUSED = 'PAUSED',
    BANNED = 'BANNED',
}

const isPostgres = process.env.DB_TYPE !== 'sqlite';

@Entity('listings')
export class Listing {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: isPostgres ? 'timestamp' : 'datetime', nullable: true })
    boostUntil: Date;


    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'owner_id' })
    owner: User;

    @Column({ type: isPostgres ? 'enum' : 'simple-enum', enum: ListingType })
    type: ListingType;


    @Column({ type: 'simple-enum', enum: ListingStatus })
    status: ListingStatus = ListingStatus.ACTIVE;

    // Polymorphic attributes: Service details, Rental specs, etc.
    @Column(isPostgres ? 'jsonb' : 'simple-json')
    attributes: any = {};


    // Geospatial data (Lat/Lng + Radius)
    // For MVP: Plain JSON. PostGIS later.
    @Column(isPostgres ? 'jsonb' : 'simple-json', { nullable: true })
    location: {
        lat: number;
        lng: number;
        address: string;
        zone?: string;
    };

    @Column(isPostgres ? {
        type: 'geography',
        spatialFeatureType: 'Point',
        srid: 4326,
        nullable: true,
    } : {
        type: 'simple-json',
        nullable: true,
    })
    coordinates: any;

    @Column('simple-array', { nullable: true })
    imageUrls: string[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}

