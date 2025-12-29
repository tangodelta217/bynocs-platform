/**
 * BYNOCS Clone - Audit Interceptor
 * Automatically logs controller actions
 */

import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
    SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { Request } from 'express';

import { AuditService } from './audit.service';

export const AUDIT_KEY = 'audit';

export interface AuditMetadata {
    eventType: string;
    action: string;
    resourceType?: string;
    resourceIdParam?: string; // Path param name for resource ID
}

/**
 * Decorator to mark controller methods for audit logging
 */
export const Audited = (metadata: AuditMetadata) => SetMetadata(AUDIT_KEY, metadata);

@Injectable()
export class AuditInterceptor implements NestInterceptor {
    constructor(
        private reflector: Reflector,
        private auditService: AuditService,
    ) { }

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const auditMetadata = this.reflector.get<AuditMetadata>(
            AUDIT_KEY,
            context.getHandler(),
        );

        // Skip if no audit metadata
        if (!auditMetadata) {
            return next.handle();
        }

        const request = context.switchToHttp().getRequest<Request>();
        const auditContext = this.auditService.extractContext(request);

        // Get resource ID from params if specified
        let resourceId: string | undefined;
        if (auditMetadata.resourceIdParam) {
            resourceId = request.params[auditMetadata.resourceIdParam];
        }

        return next.handle().pipe(
            tap(() => {
                // Log success
                this.auditService.log(
                    {
                        eventType: auditMetadata.eventType,
                        action: auditMetadata.action,
                        outcome: 'success',
                        resourceType: auditMetadata.resourceType,
                        resourceId,
                    },
                    auditContext,
                );
            }),
            catchError((error) => {
                // Log failure
                this.auditService.log(
                    {
                        eventType: auditMetadata.eventType,
                        action: auditMetadata.action,
                        outcome: 'failure',
                        reason: error.message,
                        resourceType: auditMetadata.resourceType,
                        resourceId,
                    },
                    auditContext,
                );

                return throwError(() => error);
            }),
        );
    }
}
