/**
 * BYNOCS Clone - Activity Host
 * Manages activity lifecycle and communication
 */

import {
    ActivityContext,
    ActivityEvent,
    ActivityEventType,
    ActivityLifecycle,
    ActivityState,
    CalibrationProfile,
    DEFAULT_CALIBRATION,
} from './types';
import { CalibrationEngine } from './calibration';
import { InputMapper, InputHandler } from './input-mapper';
import createSeededRandom from './random';

export type ActivityEventHandler = (event: ActivityEvent) => void;

export interface ActivityHostConfig {
    sessionId: string;
    activityId: string;
    patientId: string;
    settings: Record<string, unknown>;
    calibration?: Partial<CalibrationProfile>;
    seed?: number;
    canvas: HTMLCanvasElement;
}

/**
 * Activity Host
 * Runs activities with standardized lifecycle
 */
export class ActivityHost {
    private activity: ActivityLifecycle | null = null;
    private state: ActivityState = 'uninitialized';
    private context: ActivityContext | null = null;

    private calibration: CalibrationEngine;
    private inputMapper: InputMapper;

    private eventHandlers: Set<ActivityEventHandler> = new Set();
    private animationId: number | null = null;
    private lastFrameTime = 0;

    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;

    constructor(private config: ActivityHostConfig) {
        this.canvas = config.canvas;
        const ctx = this.canvas.getContext('2d');
        if (!ctx) {
            throw new Error('Failed to get 2D context');
        }
        this.ctx = ctx;

        // Initialize calibration
        this.calibration = new CalibrationEngine({
            ...DEFAULT_CALIBRATION,
            ...config.calibration,
        });
        this.calibration.attachCanvas(this.canvas);

        // Initialize input mapper
        this.inputMapper = new InputMapper();
    }

    /**
     * Get current state
     */
    getState(): ActivityState {
        return this.state;
    }

    /**
     * Subscribe to activity events
     */
    on(handler: ActivityEventHandler): () => void {
        this.eventHandlers.add(handler);
        return () => this.eventHandlers.delete(handler);
    }

    /**
     * Load and initialize activity
     */
    async init(activity: ActivityLifecycle): Promise<void> {
        if (this.state !== 'uninitialized') {
            throw new Error(`Cannot init from state: ${this.state}`);
        }

        this.activity = activity;

        // Create seed
        const seed = this.config.seed ?? Date.now();
        const random = createSeededRandom(seed);

        // Create context
        this.context = {
            sessionId: this.config.sessionId,
            activityId: this.config.activityId,
            patientId: this.config.patientId,
            settings: this.config.settings,
            calibration: this.calibration.getProfile(),
            random,
            seed,
            now: () => performance.now(),
            emit: (event) => this.handleActivityEvent(event),
        };

        // Initialize activity
        await this.activity.init(this.context);

        this.state = 'ready';
        this.emit({ type: 'READY', timestamp: Date.now() });
    }

    /**
     * Start the activity
     */
    start(): void {
        if (this.state !== 'ready') {
            throw new Error(`Cannot start from state: ${this.state}`);
        }

        if (!this.activity) {
            throw new Error('No activity loaded');
        }

        // Start input handling
        this.inputMapper.start();
        this.inputMapper.subscribe(this.handleInput.bind(this) as InputHandler);

        // Start activity
        this.activity.start();
        this.state = 'running';
        this.emit({ type: 'STARTED', timestamp: Date.now() });

        // Start render loop
        this.lastFrameTime = performance.now();
        this.animationLoop();
    }

    /**
     * Pause the activity
     */
    pause(): void {
        if (this.state !== 'running') return;

        this.activity?.pause?.();
        this.state = 'paused';
        this.emit({ type: 'PAUSED', timestamp: Date.now() });

        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    /**
     * Resume the activity
     */
    resume(): void {
        if (this.state !== 'paused') return;

        this.activity?.resume?.();
        this.state = 'running';
        this.emit({ type: 'RESUMED', timestamp: Date.now() });

        this.lastFrameTime = performance.now();
        this.animationLoop();
    }

    /**
     * Abort the activity
     */
    abort(): void {
        if (this.state === 'completed' || this.state === 'aborted') return;

        this.activity?.abort();
        this.state = 'aborted';
        this.emit({ type: 'ABORTED', timestamp: Date.now() });

        this.cleanup();
    }

    /**
     * Destroy and cleanup
     */
    destroy(): void {
        this.cleanup();
        this.activity?.destroy();
        this.activity = null;
        this.state = 'uninitialized';
    }

    /**
     * Get calibration engine
     */
    getCalibration(): CalibrationEngine {
        return this.calibration;
    }

    /**
     * Animation loop
     */
    private animationLoop(): void {
        if (this.state !== 'running') return;

        const now = performance.now();
        const deltaMs = now - this.lastFrameTime;
        this.lastFrameTime = now;

        // Update
        this.activity?.update?.(deltaMs);

        // Clear and render
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.activity?.render(this.ctx);

        // Continue loop
        this.animationId = requestAnimationFrame(() => this.animationLoop());
    }

    /**
     * Handle input action
     */
    private handleInput(action: { type: string; timestamp: number }): void {
        if (this.state !== 'running') return;
        this.activity?.onInput?.(action as any);
    }

    /**
     * Handle activity event
     */
    private handleActivityEvent(event: ActivityEvent): void {
        if (event.type === 'COMPLETED') {
            this.state = 'completed';
            this.cleanup();
        } else if (event.type === 'ERROR') {
            this.state = 'error';
            this.cleanup();
        }

        this.emit(event);
    }

    /**
     * Emit event to handlers
     */
    private emit(event: ActivityEvent): void {
        for (const handler of this.eventHandlers) {
            try {
                handler(event);
            } catch (error) {
                console.error('[ActivityHost] Handler error:', error);
            }
        }
    }

    /**
     * Cleanup resources
     */
    private cleanup(): void {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.inputMapper.stop();
    }
}

export default ActivityHost;
