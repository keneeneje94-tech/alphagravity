import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { join } from 'path';
import { envValidationSchema } from './config/env.validation';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { IdentityModule } from './modules/identity/identity.module';
import { UsersModule } from './modules/users/users.module';
import { ProfilesModule } from './modules/profiles/profiles.module';
import { ListingsModule } from './modules/listings/listings.module';
import { MatchingModule } from './modules/matching/matching.module';
import { InteractionsModule } from './modules/interactions/interactions.module';
import { MessagingModule } from './modules/messaging/messaging.module';
import { User } from './modules/users/entities/user.entity';
import { Profile } from './modules/profiles/entities/profile.entity';
import { Listing } from './modules/listings/entities/listing.entity';
import { Interaction } from './modules/interactions/entities/interaction.entity';
import { BotSession } from './modules/messaging/entities/bot-session.entity';
import { Payment } from './modules/payments/entities/payment.entity';
import { EscrowTransaction } from './modules/payments/entities/escrow.entity';

import { TasksModule } from './modules/tasks/tasks.module';

import { AdminModule } from './modules/admin/admin.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { PersistenceService } from './database/persistence.service';
import { NlpModule } from './modules/nlp/nlp.module';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
    ServeStaticModule.forRoot(
      {
        rootPath: join(process.cwd(), 'client', 'dist'),
        exclude: ['/api/(.*)'],
      },
      {
        rootPath: join(process.cwd(), 'uploads'),
        serveRoot: '/uploads',
      },
    ),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const isPostgres = configService.get<string>('DB_TYPE') !== 'sqlite';
        let sqliteDatabase: Buffer | undefined;

        if (!isPostgres) {
          const fs = require('fs');
          const path = require('path');
          const dbPath = path.resolve(process.cwd(), 'local.db');
          if (fs.existsSync(dbPath)) {
            sqliteDatabase = fs.readFileSync(dbPath);
            console.log('Loaded existing local.db');
          }
        }

        return {
          type: isPostgres ? 'postgres' : 'sqljs',
          host: isPostgres ? configService.get<string>('DB_HOST') : undefined,
          port: isPostgres ? configService.get<number>('DB_PORT') : undefined,
          username: isPostgres ? configService.get<string>('DB_USER') : undefined,
          password: isPostgres ? configService.get<string>('DB_PASSWORD') : undefined,
          database: isPostgres ? configService.get<string>('DB_NAME') : sqliteDatabase,
          location: undefined,
          autoSave: undefined,
          entities: [User, Profile, Listing, Interaction, BotSession, Payment, EscrowTransaction],
          synchronize: true, // Only for dev, disable in prod!


        } as any;
      },




    }),

    IdentityModule,
    UsersModule,
    ProfilesModule,
    ListingsModule,
    MatchingModule,
    InteractionsModule,
    MessagingModule,
    TasksModule,
    AdminModule,
    PaymentsModule,
  ],
  controllers: [AppController],
  providers: [AppService, PersistenceService],
})
export class AppModule { }

