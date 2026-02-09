import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Listing } from '../../listings/entities/listing.entity';

export enum InteractionType {
    WHATSAPP_CLICK = 'WHATSAPP_CLICK',
    PHONE_VIEW = 'PHONE_VIEW',
}

export enum InteractionStatus {
    INITIATED = 'INITIATED',
    CONFIRMED = 'CONFIRMED',
    DISPUTED = 'DISPUTED',
}

const isPostgres = process.env.DB_TYPE !== 'sqlite';

@Entity('interactions')
export class Interaction {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'seeker_id' })
    seeker: User;

    @ManyToOne(() => Listing)
    @JoinColumn({ name: 'listing_id' })
    listing: Listing;

    @Column({ type: isPostgres ? 'enum' : 'simple-enum', enum: InteractionType })
    type: InteractionType;

    @Column({ type: isPostgres ? 'enum' : 'simple-enum', enum: InteractionStatus })
    status: InteractionStatus = InteractionStatus.INITIATED;


    @Column(isPostgres ? 'jsonb' : 'simple-json', { nullable: true })
    metadata: any;


    @CreateDateColumn()
    createdAt: Date;
}
