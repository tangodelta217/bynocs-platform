/**
 * BYNOCS Clone - Activity Session Strategy (Simplified for Gate A)
 */

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

export interface ActivitySessionPayload {
    sessionId: string;
    activityId: string;
    patientId: string;
}

@Injectable()
export class ActivitySessionStrategy extends PassportStrategy(Strategy, 'activity-session') {
    constructor(private configService: ConfigService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get<string>('ACTIVITY_SESSION_SECRET') || 'activity-dev-secret',
        });
    }

    async validate(payload: ActivitySessionPayload) {
        if (!payload.sessionId) {
            throw new UnauthorizedException('Invalid activity session token');
        }
        return payload;
    }
}
