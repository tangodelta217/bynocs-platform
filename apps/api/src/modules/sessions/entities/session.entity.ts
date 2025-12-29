/**
 * BYNOCS Clone - Diagnostic Session Entity
 * Represents a diagnostic or therapy session
 */

import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
    ManyToOne,
    JoinColumn,
} from 'typeorm';
import { Patient } from '../../patients/entities/patient.entity';

export enum SessionStatus {
    CREATED = 'created',
    RUNNING = 'running',
    COMPLETED = 'completed',
    FAILED = 'failed',
    CANCELLED = 'cancelled',
}

export enum SessionType {
    DIAGNOSTIC = 'diagnostic',
    THERAPY = 'therapy',
}

@Entity('sessions')
@Index(['patientId', 'createdAt'])
export class Session {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    @Index()
    orgId: string;

    @Column()
    @Index()
    patientId: string;

    @ManyToOne(() => Patient)
    @JoinColumn({ name: 'patientId' })
    patient: Patient;

    @Column()
    activityId: string;

    @Column({
        type: 'enum',
        enum: SessionType,
        default: SessionType.DIAGNOSTIC,
    })
    type: SessionType;

    @Column({
        type: 'enum',
        enum: SessionStatus,
        default: SessionStatus.CREATED,
    })
    @Index()
    status: SessionStatus;

    @Column({ type: 'jsonb', nullable: true })
    settings: Record<string, unknown>;

    @Column({ type: 'jsonb', nullable: true })
    results: Record<string, unknown>;

    @Column({ nullable: true })
    sessionToken: string;

    @Column({ nullable: true })
    startedAt: Date;

    @Column({ nullable: true })
    completedAt: Date;

    @Column({ nullable: true })
    lastRequestId: string; // For idempotency

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
