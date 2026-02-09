import { Entity, PrimaryColumn, Column, UpdateDateColumn } from 'typeorm';

export enum BotStep {
    HIRE_CONFIRMATION = 'HIRE_CONFIRMATION',
    RATING = 'RATING',
}

const isPostgres = process.env.DB_TYPE !== 'sqlite';

@Entity('bot_sessions')
export class BotSession {
    @PrimaryColumn()
    userPhone: string;

    @Column()
    interactionId: string;

    @Column()
    providerId: string;

    @Column({ type: isPostgres ? 'enum' : 'simple-enum', enum: BotStep })
    step: BotStep;


    @UpdateDateColumn()
    updatedAt: Date;
}
