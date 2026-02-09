
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Interaction } from '../../interactions/entities/interaction.entity';

export enum EscrowStatus {
    HELD = 'HELD',
    RELEASED = 'RELEASED',
    REFUNDED = 'REFUNDED',
    DISPUTED = 'DISPUTED',
}

@Entity('escrow_transactions')
export class EscrowTransaction {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    amount: number;

    @Column({ type: 'simple-enum', enum: EscrowStatus, default: EscrowStatus.HELD })
    status: EscrowStatus;

    // The Seeker who paid
    @ManyToOne(() => User)
    @JoinColumn({ name: 'payerId' })
    payer: User;

    // The Provider who will receive funds
    @ManyToOne(() => User)
    @JoinColumn({ name: 'payeeId' })
    payee: User;

    // Linked Interaction (e.g., the specific job)
    @ManyToOne(() => Interaction, { nullable: true })
    @JoinColumn({ name: 'interactionId' })
    interaction: Interaction;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @Column({ nullable: true })
    releasedAt: Date;
}
