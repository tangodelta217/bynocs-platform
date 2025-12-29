/**
 * BYNOCS - Users Service
 * User management with password validation
 */

import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './entities/user.entity';

export interface CreateUserDto {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: UserRole;
    orgId?: string;
}

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }

    /**
     * Find user by email (includes password for auth)
     */
    async findByEmail(email: string): Promise<User | null> {
        return this.userRepository
            .createQueryBuilder('user')
            .where('user.email = :email', { email })
            .addSelect('user.password')
            .getOne();
    }

    /**
     * Find user by ID
     */
    async findById(id: string): Promise<User | null> {
        return this.userRepository.findOne({ where: { id } });
    }

    /**
     * Find all users in organization
     */
    async findByOrg(orgId: string): Promise<User[]> {
        return this.userRepository.find({ where: { orgId, isActive: true } });
    }

    /**
     * Create a new user
     */
    async create(dto: CreateUserDto): Promise<User> {
        // Check if email exists
        const existing = await this.findByEmail(dto.email);
        if (existing) {
            throw new ConflictException('Email already registered');
        }

        const user = this.userRepository.create({
            email: dto.email,
            password: dto.password,
            firstName: dto.firstName,
            lastName: dto.lastName,
            role: dto.role || 'consultant',
            orgId: dto.orgId || '1',
        });

        return this.userRepository.save(user);
    }

    /**
     * Update last login timestamp
     */
    async updateLastLogin(userId: string): Promise<void> {
        await this.userRepository.update(userId, { lastLoginAt: new Date() });
    }

    /**
     * Validate password
     */
    async validatePassword(email: string, password: string): Promise<User | null> {
        const user = await this.findByEmail(email);
        if (!user || !user.isActive) {
            return null;
        }

        const isValid = await user.validatePassword(password);
        return isValid ? user : null;
    }

    /**
     * Seed default users (for development)
     */
    async seedDefaultUsers(): Promise<void> {
        const defaults = [
            {
                email: 'admin@bynocs.local',
                password: 'Admin123!',
                firstName: 'Admin',
                lastName: 'User',
                role: 'admin' as UserRole,
            },
            {
                email: 'consultant@bynocs.local',
                password: 'Consult123!',
                firstName: 'John',
                lastName: 'Consultant',
                role: 'consultant' as UserRole,
            },
            {
                email: 'therapist@bynocs.local',
                password: 'Therapy123!',
                firstName: 'Jane',
                lastName: 'Therapist',
                role: 'therapist' as UserRole,
            },
        ];

        for (const userData of defaults) {
            const existing = await this.findByEmail(userData.email);
            if (!existing) {
                await this.create(userData);
                console.log(`Created default user: ${userData.email}`);
            }
        }
    }
}
