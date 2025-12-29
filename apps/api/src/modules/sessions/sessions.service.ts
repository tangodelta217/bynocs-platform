/**
 * BYNOCS Clone - Sessions Service
 * Handles session lifecycle: create, start, complete, fail
 */

import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomBytes } from 'crypto';
import { Session, SessionStatus, SessionType } from './entities/session.entity';

export interface CreateSessionDto {
    patientId: string;
    activityId: string;
    type?: SessionType;
    settings?: Record<string, unknown>;
}

export interface SubmitResultsDto {
    requestId: string;
    results: Record<string, unknown>;
}

@Injectable()
export class SessionsService {
    constructor(
        @InjectRepository(Session)
        private sessionsRepo: Repository<Session>,
    ) { }

    /**
     * Create a new session with a secure token
     */
    async create(orgId: string, dto: CreateSessionDto): Promise<Session> {
        const sessionToken = this.generateSessionToken();

        const session = this.sessionsRepo.create({
            orgId,
            patientId: dto.patientId,
            activityId: dto.activityId,
            type: dto.type || SessionType.DIAGNOSTIC,
            settings: dto.settings || {},
            sessionToken,
            status: SessionStatus.CREATED,
        });

        return this.sessionsRepo.save(session);
    }

    /**
     * Get session by ID (for Player)
     */
    async findOne(id: string): Promise<Session> {
        const session = await this.sessionsRepo.findOne({
            where: { id },
            relations: ['patient'],
        });
        if (!session) {
            throw new NotFoundException(`Session ${id} not found`);
        }
        return session;
    }

    /**
     * Get session by token (for Player handshake)
     */
    async findByToken(token: string): Promise<Session> {
        const session = await this.sessionsRepo.findOne({
            where: { sessionToken: token },
        });
        if (!session) {
            throw new NotFoundException('Invalid session token');
        }
        return session;
    }

    /**
     * Mark session as running
     */
    async start(id: string): Promise<Session> {
        const session = await this.findOne(id);

        if (session.status !== SessionStatus.CREATED) {
            throw new BadRequestException(`Cannot start session in status ${session.status}`);
        }

        session.status = SessionStatus.RUNNING;
        session.startedAt = new Date();
        return this.sessionsRepo.save(session);
    }

    /**
     * Submit results and complete session (idempotent)
     */
    async submitResults(id: string, dto: SubmitResultsDto): Promise<Session> {
        const session = await this.findOne(id);

        // Idempotency check
        if (session.lastRequestId === dto.requestId) {
            return session; // Already processed this request
        }

        if (session.status === SessionStatus.COMPLETED) {
            throw new BadRequestException('Session already completed');
        }

        session.results = dto.results;
        session.status = SessionStatus.COMPLETED;
        session.completedAt = new Date();
        session.lastRequestId = dto.requestId;

        return this.sessionsRepo.save(session);
    }

    /**
     * Mark session as failed
     */
    async fail(id: string, reason: string): Promise<Session> {
        const session = await this.findOne(id);
        session.status = SessionStatus.FAILED;
        session.results = { error: reason };
        session.completedAt = new Date();
        return this.sessionsRepo.save(session);
    }

    /**
     * Get sessions for a patient
     */
    async findByPatient(orgId: string, patientId: string): Promise<Session[]> {
        return this.sessionsRepo.find({
            where: { orgId, patientId },
            order: { createdAt: 'DESC' },
        });
    }

    private generateSessionToken(): string {
        return randomBytes(32).toString('hex');
    }
}
