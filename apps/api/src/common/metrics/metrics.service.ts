/**
 * BYNOCS Clone - Metrics Service
 * Prometheus-compatible metrics
 */

import { Injectable, OnModuleInit } from '@nestjs/common';
import { collectDefaultMetrics, Counter, Histogram, Gauge, Registry } from 'prom-client';

@Injectable()
export class MetricsService implements OnModuleInit {
    private registry: Registry;

    // HTTP metrics
    public httpRequestsTotal: Counter;
    public httpRequestDuration: Histogram;

    // Business metrics
    public diagnosticRunsTotal: Counter;
    public therapySessionsTotal: Counter;
    public licensesConsumed: Counter;
    public activeUsers: Gauge;

    // Activity metrics
    public activityDuration: Histogram;
    public suppressionEvents: Counter;

    constructor() {
        this.registry = new Registry();
        this.initMetrics();
    }

    onModuleInit() {
        // Collect default Node.js metrics
        collectDefaultMetrics({ register: this.registry });
    }

    private initMetrics() {
        // HTTP metrics
        this.httpRequestsTotal = new Counter({
            name: 'http_requests_total',
            help: 'Total number of HTTP requests',
            labelNames: ['method', 'path', 'status'],
            registers: [this.registry],
        });

        this.httpRequestDuration = new Histogram({
            name: 'http_request_duration_seconds',
            help: 'HTTP request duration in seconds',
            labelNames: ['method', 'path', 'status'],
            buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
            registers: [this.registry],
        });

        // Business metrics
        this.diagnosticRunsTotal = new Counter({
            name: 'diagnostic_runs_total',
            help: 'Total diagnostic runs',
            labelNames: ['package', 'status'],
            registers: [this.registry],
        });

        this.therapySessionsTotal = new Counter({
            name: 'therapy_sessions_total',
            help: 'Total therapy sessions',
            labelNames: ['game', 'status'],
            registers: [this.registry],
        });

        this.licensesConsumed = new Counter({
            name: 'licenses_consumed_total',
            help: 'Total licenses consumed',
            labelNames: ['type'],
            registers: [this.registry],
        });

        this.activeUsers = new Gauge({
            name: 'active_users',
            help: 'Number of active users',
            labelNames: ['org'],
            registers: [this.registry],
        });

        // Activity metrics
        this.activityDuration = new Histogram({
            name: 'activity_duration_seconds',
            help: 'Activity duration in seconds',
            labelNames: ['activity_type', 'activity_id'],
            buckets: [30, 60, 120, 300, 600, 900, 1800],
            registers: [this.registry],
        });

        this.suppressionEvents = new Counter({
            name: 'suppression_events_total',
            help: 'Total suppression events detected',
            labelNames: ['game'],
            registers: [this.registry],
        });
    }

    /**
     * Get metrics in Prometheus format
     */
    async getMetrics(): Promise<string> {
        return this.registry.metrics();
    }

    /**
     * Get content type for Prometheus
     */
    getContentType(): string {
        return this.registry.contentType;
    }

    // Convenience methods

    recordHttpRequest(method: string, path: string, status: number, duration: number) {
        const labels = { method, path: this.normalizePath(path), status: String(status) };
        this.httpRequestsTotal.inc(labels);
        this.httpRequestDuration.observe(labels, duration);
    }

    recordDiagnosticRun(packageId: string, status: string) {
        this.diagnosticRunsTotal.inc({ package: packageId, status });
    }

    recordTherapySession(gameId: string, status: string) {
        this.therapySessionsTotal.inc({ game: gameId, status });
    }

    recordLicenseConsumption(amount: number) {
        this.licensesConsumed.inc({ type: 'consumed' }, amount);
    }

    recordSuppressionEvent(gameId: string) {
        this.suppressionEvents.inc({ game: gameId });
    }

    private normalizePath(path: string): string {
        // Replace UUIDs with :id placeholder
        return path.replace(
            /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,
            ':id',
        );
    }
}
