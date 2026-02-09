import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

const isPostgres = process.env.DB_TYPE !== 'sqlite';

@Entity('profiles')
export class Profile {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @OneToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn()
    user: User;

    @Column({ nullable: true })
    fullName: string;

    @Column({ nullable: true })
    displayName: string; // "Mama Nkechi"

    @Column({ nullable: true })
    bio: string;

    // JSONB for flexible location data (for MVP) or PostGIS column later
    @Column(isPostgres ? 'jsonb' : 'simple-json', { nullable: true })
    location: {

        address?: string;
        lat?: number;
        lng?: number;
        city?: string;
        zone?: string; // e.g "Independence Layout"
    };

    // For Service Providers
    @Column('simple-array', { nullable: true })
    skills: string[]; // ["plumbing", "generator_repair"]

    @Column('float', { default: 0 })
    hourlyRate: number; // Optional base rate

    @Column({ default: true })
    isAvailable: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
