/**
 * BYNOCS Clone - Logger Service
 * Structured logging using Pino
 */

import { Injectable, LoggerService, LogLevel } from '@nestjs/common';
import pino, { Logger } from 'pino';

export interface LogContext {
    requestId?: string;
    userId?: string;
    orgId?: string;
    [key: string]: unknown;
}

@Injectable()
export class StructuredLogger implements LoggerService {
    private logger: Logger;

    constructor() {
        this.logger = pino({
            level: process.env.LOG_LEVEL || 'info',
            formatters: {
                level: (label) => ({ level: label }),
            },
            base: {
                service: 'bynocs-api',
                env: process.env.NODE_ENV || 'development',
            },
            timestamp: pino.stdTimeFunctions.isoTime,
            // Pretty print in development
            transport: process.env.NODE_ENV === 'development'
                ? {
                    target: 'pino-pretty',
                    options: {
                        colorize: true,
                        translateTime: 'HH:MM:ss',
                        ignore: 'pid,hostname',
                    },
                }
                : undefined,
        });
    }

    log(message: string, context?: LogContext | string) {
        this.info(message, context);
    }

    info(message: string, context?: LogContext | string) {
        const ctx = this.normalizeContext(context);
        this.logger.info(ctx, message);
    }

    error(message: string, trace?: string, context?: LogContext | string) {
        const ctx = this.normalizeContext(context);
        if (trace) {
            ctx.stack = trace;
        }
        this.logger.error(ctx, message);
    }

    warn(message: string, context?: LogContext | string) {
        const ctx = this.normalizeContext(context);
        this.logger.warn(ctx, message);
    }

    debug(message: string, context?: LogContext | string) {
        const ctx = this.normalizeContext(context);
        this.logger.debug(ctx, message);
    }

    verbose(message: string, context?: LogContext | string) {
        const ctx = this.normalizeContext(context);
        this.logger.trace(ctx, message);
    }

    setLogLevels(levels: LogLevel[]) {
        // Not used with Pino
    }

    /**
     * Create a child logger with bound context
     */
    child(context: LogContext): StructuredLogger {
        const childLogger = new StructuredLogger();
        childLogger.logger = this.logger.child(context);
        return childLogger;
    }

    private normalizeContext(context?: LogContext | string): Record<string, unknown> {
        if (!context) return {};
        if (typeof context === 'string') {
            return { context };
        }
        return context;
    }
}

/**
 * Request logging context
 */
export interface RequestLogContext {
    requestId: string;
    method: string;
    path: string;
    userId?: string;
    orgId?: string;
    statusCode?: number;
    duration?: number;
}
