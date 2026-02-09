import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

const isPostgres = process.env.DB_TYPE !== 'sqlite';

export enum UserRole {
    SEEKER = 'seeker',
    PROVIDER = 'provider',
    LANDLORD = 'landlord',
    ADMIN = 'admin',
}

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ unique: true })
    phoneHash: string; // Storing hashed phone or raw phone for MVP? MVP: raw phone for simplicity, hash later.

    @Column({ default: false })
    isVerified: boolean;

    @Column({ type: isPostgres ? 'timestamp' : 'datetime', nullable: true })
    verifiedUntil: Date;


    @Column('simple-array')
    roles: UserRole[] = [UserRole.SEEKER];


    @Column('float', { default: 0.0 })
    trustScore: number;

    @Column({ nullable: true })
    lastActiveAt: Date;

    @CreateDateColumn()
    createdAt: Date;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.00 })
    walletBalance: number;

    @UpdateDateColumn()
    updatedAt: Date;
}

