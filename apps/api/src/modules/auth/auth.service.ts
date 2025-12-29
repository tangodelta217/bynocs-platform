/**
 * BYNOCS - Auth Service
 * Real authentication with bcrypt password validation
 */

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';

export interface TokenPayload {
    sub: string;
    email: string;
    role: string;
    orgId: string;
}

export interface AuthResponse {
    accessToken: string;
    expiresIn: number;
    user: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        role: string;
    };
}

@Injectable()
export class AuthService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly usersService: UsersService,
    ) { }

    /**
     * Login with email and password
     */
    async login(email: string, password: string): Promise<AuthResponse> {
        const user = await this.usersService.validatePassword(email, password);

        if (!user) {
            throw new UnauthorizedException('Invalid email or password');
        }

        // Create JWT payload
        const payload: TokenPayload = {
            sub: user.id,
            email: user.email,
            role: user.role,
            orgId: user.orgId,
        };

        // Update last login
        await this.usersService.updateLastLogin(user.id);

        return {
            accessToken: this.jwtService.sign(payload),
            expiresIn: 900, // 15 minutes in seconds
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
            },
        };
    }

    /**
     * Validate user from JWT payload
     */
    async validateUser(userId: string) {
        const user = await this.usersService.findById(userId);
        if (!user || !user.isActive) {
            throw new UnauthorizedException('User not found or inactive');
        }
        return user;
    }

    /**
     * Issue a new token (for refresh)
     */
    async refreshToken(userId: string): Promise<{ accessToken: string }> {
        const user = await this.validateUser(userId);

        const payload: TokenPayload = {
            sub: user.id,
            email: user.email,
            role: user.role,
            orgId: user.orgId,
        };

        return {
            accessToken: this.jwtService.sign(payload),
        };
    }
}
