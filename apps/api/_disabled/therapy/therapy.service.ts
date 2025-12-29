/**
 * BYNOCS Clone - Therapy Service
 * API service for managing therapy sessions
 */

import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { TherapySession, TherapySessionResult } from './entities/therapy-session.entity';
import { PatientService } from '../patients/patient.service';

export interface StartTherapyDto {
    patientId: string;
    gameId: string;
    targetDurationMinutes: number;
    startingLevel?: number;
    contrastBalance?: number;
    settings?: Record<string, unknown>;
}

export interface CompleteTherapyDto {
    actualDurationSeconds: number;
    finalLevel: number;
    finalContrastBalance: number;
    result: TherapySessionResult;
}

const THERAPY_GAMES = [
    'dichoptic-breakout',
    'dichoptic-tetris',
    'dichoptic-pacman',
    'vergence-space',
    'anti-suppression-game',
];

@Injectable()
export class TherapyService {
    constructor(
        @InjectRepository(TherapySession)
        private sessionRepository: Repository<TherapySession>,
        private patientService: PatientService,
    ) { }

    async getAvailableGames() {
        return [
            {
                id: 'dichoptic-breakout',
                name: 'Dichoptic Breakout',
                category: 'dichoptic',
                description: 'Classic breakout game with dichoptic presentation',
                minDuration: 5,
                maxDuration: 30,
            },
            {
                id: 'dichoptic-tetris',
                name: 'Dichoptic Tetris',
                category: 'dichoptic',
                description: 'Tetris with falling blocks shown to different eyes',
                minDuration: 5,
                maxDuration: 30,
            },
            {
                id: 'vergence-space',
                name: 'Vergence Space',
                category: 'vergence',
                description: 'Space shooter for vergence training',
                minDuration: 5,
                maxDuration: 20,
            },
            {
                id: 'anti-suppression-game',
                name: 'Anti-Suppression Training',
                category: 'anti-suppression',
                description: 'Targeted training to reduce suppression',
                minDuration: 5,
                maxDuration: 15,
            },
        ];
    }

    async startSession(
        orgId: string,
        userId: string,
        dto: StartTherapyDto,
    ): Promise<TherapySession> {
        // Verify patient
        const patient = await this.patientService.findOne(dto.patientId, orgId);
        if (!patient) {
            throw new BadRequestException('Patient not found');
        }

        // Verify game ID
        if (!THERAPY_GAMES.includes(dto.gameId)) {
            throw new BadRequestException(`Unknown game: ${dto.gameId}`);
        }

        // Check for in-progress session
        const existing = await this.sessionRepository.findOne({
            where: {
                patientId: dto.patientId,
                status: 'in_progress',
            },
        });

        if (existing) {
            throw new ConflictException('Patient already has an in-progress session');
        }

        // Create session
        const session = this.sessionRepository.create({
            orgId,
            patientId: dto.patientId,
            startedById: userId,
            gameId: dto.gameId,
            status: 'in_progress',
            targetDurationMinutes: dto.targetDurationMinutes,
            startingLevel: dto.startingLevel ?? 1,
            contrastBalance: dto.contrastBalance ?? 0.5,
            settings: dto.settings ?? null,
        });

        return this.sessionRepository.save(session);
    }

    async pauseSession(
        sessionId: string,
        orgId: string,
    ): Promise<TherapySession> {
        const session = await this.getSession(sessionId, orgId);

        if (session.status !== 'in_progress') {
            throw new ConflictException('Can only pause in-progress sessions');
        }

        session.status = 'paused';
        return this.sessionRepository.save(session);
    }

    async resumeSession(
        sessionId: string,
        orgId: string,
    ): Promise<TherapySession> {
        const session = await this.getSession(sessionId, orgId);

        if (session.status !== 'paused') {
            throw new ConflictException('Can only resume paused sessions');
        }

        session.status = 'in_progress';
        return this.sessionRepository.save(session);
    }

    async completeSession(
        sessionId: string,
        orgId: string,
        dto: CompleteTherapyDto,
    ): Promise<TherapySession> {
        const session = await this.getSession(sessionId, orgId);

        if (session.status !== 'in_progress' && session.status !== 'paused') {
            throw new ConflictException('Session is not active');
        }

        session.status = 'completed';
        session.actualDurationSeconds = dto.actualDurationSeconds;
        session.finalLevel = dto.finalLevel;
        session.finalContrastBalance = dto.finalContrastBalance;
        session.result = dto.result;
        session.completedAt = new Date();

        // Update patient's lastTherapyAt
        await this.patientService.updateLastTherapy(session.patientId, orgId);

        return this.sessionRepository.save(session);
    }

    async cancelSession(
        sessionId: string,
        orgId: string,
    ): Promise<void> {
        const session = await this.getSession(sessionId, orgId);

        if (session.status === 'completed') {
            throw new ConflictException('Cannot cancel completed session');
        }

        session.status = 'cancelled';
        await this.sessionRepository.save(session);
    }

    async getSession(
        sessionId: string,
        orgId: string,
    ): Promise<TherapySession> {
        const session = await this.sessionRepository.findOne({
            where: { id: sessionId, orgId },
        });

        if (!session) {
            throw new BadRequestException('Session not found');
        }

        return session;
    }

    async getSessionsByPatient(
        patientId: string,
        orgId: string,
    ): Promise<TherapySession[]> {
        return this.sessionRepository.find({
            where: { patientId, orgId },
            order: { createdAt: 'DESC' },
        });
    }

    async getPatientProgress(
        patientId: string,
        orgId: string,
    ): Promise<PatientTherapyProgress> {
        const sessions = await this.getSessionsByPatient(patientId, orgId);
        const completed = sessions.filter((s) => s.status === 'completed');

        if (completed.length === 0) {
            return {
                totalSessions: 0,
                totalMinutes: 0,
                averageLevel: 0,
                progressTrend: [],
            };
        }

        const totalMinutes = completed.reduce(
            (sum, s) => sum + (s.actualDurationSeconds ?? 0) / 60,
            0,
        );

        const averageLevel = completed.reduce(
            (sum, s) => sum + (s.finalLevel ?? s.startingLevel),
            0,
        ) / completed.length;

        // Build progress trend (last 10 sessions)
        const progressTrend = completed
            .slice(0, 10)
            .reverse()
            .map((s) => ({
                date: s.completedAt?.toISOString() ?? s.createdAt.toISOString(),
                level: s.finalLevel ?? s.startingLevel,
                score: s.result?.totalScore ?? 0,
            }));

        return {
            totalSessions: completed.length,
            totalMinutes: Math.round(totalMinutes),
            averageLevel: Math.round(averageLevel * 10) / 10,
            progressTrend,
        };
    }
}

interface PatientTherapyProgress {
    totalSessions: number;
    totalMinutes: number;
    averageLevel: number;
    progressTrend: Array<{
        date: string;
        level: number;
        score: number;
    }>;
}
