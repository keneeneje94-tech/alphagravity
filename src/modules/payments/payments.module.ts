import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { User } from '../users/entities/user.entity';
import { Listing } from '../listings/entities/listing.entity';

import { Payment } from './entities/payment.entity';
import { EscrowTransaction } from './entities/escrow.entity';
import { Interaction } from '../interactions/entities/interaction.entity';

@Module({
    imports: [TypeOrmModule.forFeature([User, Listing, Payment, EscrowTransaction, Interaction])],
    controllers: [PaymentsController],
    providers: [PaymentsService],
    exports: [PaymentsService],
})
export class PaymentsModule { }

