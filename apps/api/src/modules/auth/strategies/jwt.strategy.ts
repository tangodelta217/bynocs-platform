/**
 * BYNOCS Clone - JWT Strategy (Simplified for Gate A)
 */

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

export interface JwtPayload {
    sub: string;
    email: string;
    role: string;
    org: string;
    iat?: number;
    exp?: number;
}

export interface RequestUser {
    id: string;
    orgId: string;
    role: string;
    email: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
    constructor(private configService: ConfigService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get<string>('JWT_SECRET') || 'dev-secret-change-in-production',
        });
    }

    async validate(payload: JwtPayload): Promise<RequestUser> {
        return {
            id: payload.sub,
            orgId: payload.org || '1',
            role: payload.role || 'user',
            email: payload.email,
        };
    }
}
