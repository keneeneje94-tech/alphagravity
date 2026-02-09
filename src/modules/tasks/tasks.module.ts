import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TasksService } from './tasks.service';
import { InteractionsModule } from '../interactions/interactions.module';
import { MessagingModule } from '../messaging/messaging.module';

@Module({
    imports: [
        ScheduleModule.forRoot(),
        InteractionsModule,
        MessagingModule,
    ],
    providers: [TasksService],
})
export class TasksModule { }
