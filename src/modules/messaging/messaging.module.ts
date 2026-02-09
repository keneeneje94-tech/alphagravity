import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MessagingController } from './messaging.controller';
import { WhatsappController } from './whatsapp.controller';
import { MessagingService } from './messaging.service';
import { WhatsAppService } from './whatsapp.service';
import { UsersModule } from '../users/users.module';
import { BotSession } from './entities/bot-session.entity';

@Module({
    imports: [
        UsersModule,
        TypeOrmModule.forFeature([BotSession]),
    ],
    controllers: [MessagingController, WhatsappController],
    providers: [MessagingService, WhatsAppService],
    exports: [MessagingService, WhatsAppService],
})
export class MessagingModule { }

