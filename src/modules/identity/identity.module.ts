import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import * as redisStore from 'cache-manager-redis-store';
import { IdentityController } from './identity.controller';
import { IdentityService } from './identity.service';
import { UsersModule } from '../users/users.module';
import { MessagingModule } from '../messaging/messaging.module';
import { JwtStrategy } from './jwt.strategy';

@Module({
    imports: [
        UsersModule,
        MessagingModule,
        PassportModule,
        ConfigModule,
        CacheModule.registerAsync({
            imports: [ConfigModule],
            useFactory: async (configService: ConfigService) => {
                const redisHost = configService.get<string>('REDIS_HOST');
                if (redisHost === 'localhost' || redisHost === 'memory' || !redisHost) {
                    console.log('Using In-Memory Cache for Identity');
                    return { ttl: 600 * 1000 }; // Memory store is default
                }
                return {
                    store: redisStore,
                    host: redisHost,
                    port: configService.get('REDIS_PORT'),
                    ttl: 600, // 10 minutes
                };
            },
            inject: [ConfigService],
        }),

        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: async (configService: ConfigService) => ({
                secret: configService.get<string>('JWT_SECRET'),
                signOptions: { expiresIn: '60d' },
            }),
        }),
    ],

    controllers: [IdentityController],
    providers: [IdentityService, JwtStrategy],
    exports: [IdentityService, JwtModule], // Export JwtModule for other modules to use AuthGuard? Or just export Strategy
})
export class IdentityModule { }
