
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum PaymentStatus {
    PENDING = 'PENDING',
    SUCCESS = 'SUCCESS',
    FAILED = 'FAILED',
}

export enum PaymentType {
    VERIFICATION_BADGE = 'VERIFICATION_BADGE',
    LISTING_BOOST = 'LISTING_BOOST',
    SERVICE_FEE = 'SERVICE_FEE',
    ESCROW_DEPOSIT = 'ESCROW_DEPOSIT',
}

@Entity('payments')
export class Payment {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    reference: string; // Paystack Reference

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    amount: number;

    @Column({ type: 'simple-enum', enum: PaymentType })
    type: PaymentType;

    @Column({ type: 'simple-enum', enum: PaymentStatus, default: PaymentStatus.PENDING })
    status: PaymentStatus;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'userId' })
    user: User;

    @Column({ type: 'simple-json', nullable: true })
    metadata: any;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
