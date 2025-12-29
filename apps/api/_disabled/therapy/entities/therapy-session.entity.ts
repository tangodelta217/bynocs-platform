/**
 * BYNOCS Clone - Therapy Session Entity
 */

import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    OneToMany,
    JoinColumn,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
} from 'typeorm';

import { Patient } from '../../patients/entities/patient.entity';
import { User } from '../../users/entities/user.entity';

export type TherapySessionStatus = 'scheduled' | 'in_progress' | 'completed' | 'paused' | 'cancelled';

@Entity('therapy_sessions')
@Index(['patientId', 'createdAt'])
@Index(['orgId', 'status'])
export class TherapySession {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid' })
    orgId: string;

    @Column({ type: 'uuid' })
    patientId: string;

    @ManyToOne(() => Patient)
    @JoinColumn({ name: 'patientId' })
    patient: Patient;

    @Column({ type: 'uuid' })
    startedById: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'startedById' })
    startedBy: User;

    @Column({ type: 'varchar', length: 50 })
    gameId: string;

    @Column({ type: 'varchar', length: 20 })
    status: TherapySessionStatus;

    @Column({ type: 'int' })
    targetDurationMinutes: number;

    @Column({ type: 'int', nullable: true })
    actualDurationSeconds: number | null;

    @Column({ type: 'int', default: 1 })
    startingLevel: number;

    @Column({ type: 'int', nullable: true })
    finalLevel: number | null;

    @Column({ type: 'float' })
    contrastBalance: number;

    @Column({ type: 'float', nullable: true })
    finalContrastBalance: number | null;

    @Column({ type: 'jsonb', nullable: true })
    settings: Record<string, unknown> | null;

    @Column({ type: 'jsonb', nullable: true })
    result: TherapySessionResult | null;

    @Column({ type: 'varchar', length: 10, default: 'en-US' })
    locale: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @Column({ type: 'timestamp', nullable: true })
    completedAt: Date | null;
}

export interface TherapySessionResult {
    totalScore: number;
    correctResponses: number;
    totalResponses: number;
    averageReactionTimeMs: number;
    suppressionEvents: number;
    levelHistory: LevelProgression[];
}

export interface LevelProgression {
    level: number;
    startTime: number;
    endTime: number;
    score: number;
    passed: boolean;
}
