/**
 * BYNOCS - Auth Module
 * JWT authentication with guards
 */

import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { CaslAbilityFactory } from './casl-ability.factory';
import { JwtAuthGuard, RolesGuard } from './guards';
import { UsersModule } from '../users/users.module';

@Module({
    imports: [
        UsersModule,
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            useFactory: async (configService: ConfigService) => ({
                secret: configService.get<string>('JWT_SECRET') || 'dev-secret-change-in-production',
                signOptions: {
                    expiresIn: configService.get<string>('JWT_ACCESS_EXPIRATION', '15m'),
                },
            }),
            inject: [ConfigService],
        }),
    ],
    controllers: [AuthController],
    providers: [
        AuthService,
        JwtStrategy,
        CaslAbilityFactory,
        JwtAuthGuard,
        RolesGuard,
    ],
    exports: [AuthService, CaslAbilityFactory, JwtAuthGuard, RolesGuard, JwtModule],
})
export class AuthModule { }
