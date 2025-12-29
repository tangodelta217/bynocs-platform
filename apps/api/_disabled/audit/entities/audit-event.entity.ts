/**
 * BYNOCS Clone - Audit Event Entity
 */

import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    Index,
} from 'typeorm';

export type AuditOutcome = 'success' | 'failure';

@Entity('audit_events')
@Index(['eventType', 'createdAt'])
@Index(['actorUserId', 'createdAt'])
@Index(['resourceType', 'resourceId'])
@Index(['orgId', 'createdAt'])
export class AuditEvent {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid', nullable: true })
    orgId: string | null;

    @Column({ type: 'varchar', length: 50 })
    eventType: string;

    @Column({ type: 'varchar', length: 100 })
    action: string;

    // Actor information
    @Column({ type: 'uuid', nullable: true })
    actorUserId: string | null;

    @Column({ type: 'varchar', length: 255, nullable: true })
    actorEmail: string | null;

    @Column({ type: 'varchar', length: 50 })
    actorIp: string;

    @Column({ type: 'varchar', length: 500, nullable: true })
    actorUserAgent: string | null;

    // Resource information
    @Column({ type: 'varchar', length: 50, nullable: true })
    resourceType: string | null;

    @Column({ type: 'uuid', nullable: true })
    resourceId: string | null;

    // Outcome
    @Column({ type: 'varchar', length: 20 })
    outcome: AuditOutcome;

    @Column({ type: 'varchar', length: 500, nullable: true })
    reason: string | null;

    // Additional metadata (JSONB)
    @Column({ type: 'jsonb', nullable: true })
    metadata: Record<string, unknown> | null;

    @CreateDateColumn()
    createdAt: Date;
}
