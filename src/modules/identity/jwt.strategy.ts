import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../modules/users/entities/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        @InjectRepository(User)
        private usersRepository: Repository<User>,
        private configService: ConfigService,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get<string>('JWT_SECRET') || 'FALLBACK_SECRET_FOR_BUILD', // Fallback needed for types, but validation prevents runtime issue
        });
    }


    async validate(payload: any) {
        // Payload contains "sub" which is "user_uuid" per `IdentityService.verifyOtp`
        // verifyOtp returns: { sub: `user_${user.id}` } which is weird.
        // Let's verify `IdentityService` token structure first.

        // In IdentityService previously viewed:
        // const mockToken = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.user_${user.id}`;
        // It was a MOCK token, not a real signed JWT.

        // So we need to:
        // 1. Update IdentityService to sign REAL tokens.
        // 2. Here, validate payload.sub = userId.

        // Let's assume we will fix IdentityService next.
        // Standard payload: { sub: userId, iat: ... }
        const user = await this.usersRepository.findOne({ where: { id: payload.sub } });
        if (!user) {
            throw new UnauthorizedException();
        }
        return user;
    }
}
