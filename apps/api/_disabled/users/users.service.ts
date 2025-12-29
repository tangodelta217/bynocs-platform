/**
 * BYNOCS Clone - Users Service (Minimal for Gate A)
 */

import { Injectable } from '@nestjs/common';

export interface User {
    id: string;
    email: string;
    passwordHash: string;
    role: string;
    orgId: string;
}

@Injectable()
export class UsersService {
    // Mock users for Gate A
    private users: User[] = [
        {
            id: '1',
            email: 'admin@bynocs.local',
            passwordHash: '$2b$10$mock', // In real impl, use bcrypt
            role: 'admin',
            orgId: '1',
        },
    ];

    async findByEmail(email: string): Promise<User | null> {
        return this.users.find((u) => u.email === email) || null;
    }

    async findById(id: string): Promise<User | null> {
        return this.users.find((u) => u.id === id) || null;
    }
}
