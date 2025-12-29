/**
 * BYNOCS Clone - Audit Service
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, ILike } from 'typeorm';
import { Request } from 'express';

import { AuditEvent, AuditOutcome } from './entities/audit-event.entity';

export interface CreateAuditEventDto {
    eventType: string;
    action: string;
    outcome: AuditOutcome;
    reason?: string;
    resourceType?: string;
    resourceId?: string;
    metadata?: Record<string, unknown>;
}

export interface AuditContext {
    userId?: string;
    userEmail?: string;
    orgId?: string;
    ip: string;
    userAgent?: string;
}

export interface AuditQueryParams {
    eventType?: string;
    action?: string;
    actorUserId?: string;
    resourceType?: string;
    resourceId?: string;
    startDate?: Date;
    endDate?: Date;
    outcome?: AuditOutcome;
    limit?: number;
    offset?: number;
}

@Injectable()
export class AuditService {
    constructor(
        @InjectRepository(AuditEvent)
        private auditRepository: Repository<AuditEvent>,
    ) { }

    /**
     * Create an audit event
     */
    async log(dto: CreateAuditEventDto, context: AuditContext): Promise<AuditEvent> {
        const event = this.auditRepository.create({
            orgId: context.orgId ?? null,
            eventType: dto.eventType,
            action: dto.action,
            actorUserId: context.userId ?? null,
            actorEmail: context.userEmail ?? null,
            actorIp: context.ip,
            actorUserAgent: context.userAgent ?? null,
            resourceType: dto.resourceType ?? null,
            resourceId: dto.resourceId ?? null,
            outcome: dto.outcome,
            reason: dto.reason ?? null,
            metadata: dto.metadata ?? null,
        });

        return this.auditRepository.save(event);
    }

    /**
     * Extract audit context from request
     */
    extractContext(request: Request): AuditContext {
        const user = (request as any).user;

        return {
            userId: user?.id,
            userEmail: user?.email,
            orgId: user?.orgId,
            ip: this.getClientIp(request),
            userAgent: request.headers['user-agent'],
        };
    }

    /**
     * Log authentication events
     */
    async logAuth(
        action: string,
        outcome: AuditOutcome,
        context: AuditContext,
        reason?: string,
    ): Promise<void> {
        await this.log(
            { eventType: 'auth', action, outcome, reason },
            context,
        );
    }

    /**
     * Log patient access events
     */
    async logPatientAccess(
        action: string,
        patientId: string,
        outcome: AuditOutcome,
        context: AuditContext,
    ): Promise<void> {
        await this.log(
            { eventType: 'patient', action, outcome, resourceType: 'patient', resourceId: patientId },
            context,
        );
    }

    /**
     * Log diagnostic events
     */
    async logDiagnostic(
        action: string,
        runId: string,
        outcome: AuditOutcome,
        context: AuditContext,
        metadata?: Record<string, unknown>,
    ): Promise<void> {
        await this.log(
            { eventType: 'diagnostic', action, outcome, resourceType: 'diagnostic_run', resourceId: runId, metadata },
            context,
        );
    }

    /**
     * Log therapy events
     */
    async logTherapy(
        action: string,
        sessionId: string,
        outcome: AuditOutcome,
        context: AuditContext,
        metadata?: Record<string, unknown>,
    ): Promise<void> {
        await this.log(
            { eventType: 'therapy', action, outcome, resourceType: 'therapy_session', resourceId: sessionId, metadata },
            context,
        );
    }

    /**
     * Log license events
     */
    async logLicense(
        action: string,
        outcome: AuditOutcome,
        context: AuditContext,
        metadata?: Record<string, unknown>,
    ): Promise<void> {
        await this.log(
            { eventType: 'license', action, outcome, metadata },
            context,
        );
    }

    /**
     * Log report events
     */
    async logReport(
        action: string,
        patientId: string,
        outcome: AuditOutcome,
        context: AuditContext,
    ): Promise<void> {
        await this.log(
            { eventType: 'report', action, outcome, resourceType: 'patient', resourceId: patientId },
            context,
        );
    }

    /**
     * Query audit events
     */
    async query(params: AuditQueryParams): Promise<{ data: AuditEvent[]; total: number }> {
        const where: any = {};

        if (params.eventType) where.eventType = params.eventType;
        if (params.action) where.action = params.action;
        if (params.actorUserId) where.actorUserId = params.actorUserId;
        if (params.resourceType) where.resourceType = params.resourceType;
        if (params.resourceId) where.resourceId = params.resourceId;
        if (params.outcome) where.outcome = params.outcome;

        if (params.startDate && params.endDate) {
            where.createdAt = Between(params.startDate, params.endDate);
        }

        const [data, total] = await this.auditRepository.findAndCount({
            where,
            order: { createdAt: 'DESC' },
            take: params.limit ?? 50,
            skip: params.offset ?? 0,
        });

        return { data, total };
    }

    private getClientIp(request: Request): string {
        const forwarded = request.headers['x-forwarded-for'];
        if (forwarded) {
            return Array.isArray(forwarded) ? forwarded[0] : forwarded.split(',')[0];
        }
        return request.ip || 'unknown';
    }
}
