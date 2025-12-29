/**
 * BYNOCS - Psychophysics Engine
 * Implements 2-down 1-up staircase for 4AFC threshold estimation
 */

import {
    StaircaseConfig,
    StaircaseState,
    DEFAULT_STAIRCASE_CONFIG
} from './types';

export class PsychophysicsEngine {
    private config: StaircaseConfig;
    private state: StaircaseState;
    private responses: boolean[];

    constructor(config: StaircaseConfig = DEFAULT_STAIRCASE_CONFIG) {
        this.config = config;
        this.responses = [];
        this.state = this.createInitialState();
    }

    /**
     * Create initial staircase state
     */
    private createInitialState(): StaircaseState {
        return {
            currentLevelLog: this.config.startLevelLog,
            currentStepSize: this.config.stepLarge,
            reversals: [],
            correctStreak: 0,
            direction: null,
            trialCount: 0,
            catchTrialCount: 0,
            finished: false,
        };
    }

    /**
     * Get current disparity level in arcsec
     */
    getCurrentArcsec(): number {
        return Math.pow(10, this.state.currentLevelLog);
    }

    /**
     * Get current level in log10(arcsec)
     */
    getCurrentLogLevel(): number {
        return this.state.currentLevelLog;
    }

    /**
     * Check if this trial should be a catch trial (0 disparity)
     */
    shouldBeCatchTrial(): boolean {
        if (this.state.trialCount === 0) return false; // Never first trial

        // Simple deterministic catch trial insertion
        const catchInterval = Math.floor(1 / this.config.catchTrialProportion);
        return (this.state.trialCount + 1) % catchInterval === 0;
    }

    /**
     * Get the step size based on number of reversals
     */
    private getCurrentStepSize(): number {
        const reversalCount = this.state.reversals.length;

        if (reversalCount >= this.config.stepReduction2) {
            return this.config.stepSmall;
        } else if (reversalCount >= this.config.stepReduction1) {
            return this.config.stepMedium;
        }
        return this.config.stepLarge;
    }

    /**
     * Process a response and update the staircase
     * Returns the updated state
     */
    processResponse(correct: boolean, isCatchTrial: boolean): StaircaseState {
        this.state.trialCount++;
        this.responses.push(correct);

        if (isCatchTrial) {
            this.state.catchTrialCount++;
            // Catch trials don't affect staircase
            return { ...this.state };
        }

        // 2-down 1-up rule
        if (correct) {
            this.state.correctStreak++;

            if (this.state.correctStreak >= 2) {
                // Two consecutive correct - go DOWN (harder)
                this.moveDown();
                this.state.correctStreak = 0;
            }
        } else {
            // Incorrect - go UP (easier)
            this.moveUp();
            this.state.correctStreak = 0;
        }

        // Check termination
        this.checkTermination();

        return { ...this.state };
    }

    /**
     * Move to harder level (lower arcsec)
     */
    private moveDown(): void {
        const stepSize = this.getCurrentStepSize();
        const newLevel = this.state.currentLevelLog - stepSize;

        // Check for reversal
        if (this.state.direction === 'up') {
            this.state.reversals.push(this.state.currentLevelLog);
        }

        this.state.direction = 'down';
        this.state.currentLevelLog = Math.max(this.config.minLevelLog, newLevel);
        this.state.currentStepSize = stepSize;
    }

    /**
     * Move to easier level (higher arcsec)
     */
    private moveUp(): void {
        const stepSize = this.getCurrentStepSize();
        const newLevel = this.state.currentLevelLog + stepSize;

        // Check for reversal
        if (this.state.direction === 'down') {
            this.state.reversals.push(this.state.currentLevelLog);
        }

        this.state.direction = 'up';
        this.state.currentLevelLog = Math.min(this.config.maxLevelLog, newLevel);
        this.state.currentStepSize = stepSize;
    }

    /**
     * Check if staircase should terminate
     */
    private checkTermination(): void {
        if (this.state.reversals.length >= this.config.reversalsToStop) {
            this.state.finished = true;
        }
        if (this.state.trialCount >= this.config.maxTrials) {
            this.state.finished = true;
        }
    }

    /**
     * Check if staircase is finished
     */
    isFinished(): boolean {
        return this.state.finished;
    }

    /**
     * Calculate threshold from reversals
     * Uses mean of last N reversals (typically last 6)
     */
    calculateThreshold(): { logArcsec: number; arcsec: number; ci95: [number, number] } {
        const reversals = this.state.reversals;

        if (reversals.length < 4) {
            // Not enough reversals, use last level
            return {
                logArcsec: this.state.currentLevelLog,
                arcsec: Math.pow(10, this.state.currentLevelLog),
                ci95: [
                    Math.pow(10, this.state.currentLevelLog - 0.3),
                    Math.pow(10, this.state.currentLevelLog + 0.3)
                ]
            };
        }

        // Use last 6 reversals (or all if fewer)
        const lastN = Math.min(6, reversals.length);
        const usedReversals = reversals.slice(-lastN);

        // Calculate mean
        const mean = usedReversals.reduce((a, b) => a + b, 0) / usedReversals.length;

        // Calculate standard deviation
        const variance = usedReversals.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / usedReversals.length;
        const sd = Math.sqrt(variance);

        // 95% CI (±1.96 * SE)
        const se = sd / Math.sqrt(usedReversals.length);
        const ci95Low = mean - 1.96 * se;
        const ci95High = mean + 1.96 * se;

        return {
            logArcsec: mean,
            arcsec: Math.pow(10, mean),
            ci95: [Math.pow(10, ci95Low), Math.pow(10, ci95High)]
        };
    }

    /**
     * Get catch trial accuracy
     */
    getCatchTrialAccuracy(catchResponses: boolean[]): number {
        if (catchResponses.length === 0) return 0;
        const correct = catchResponses.filter(r => r).length;
        return correct / catchResponses.length;
    }

    /**
     * Get overall accuracy
     */
    getOverallAccuracy(): number {
        if (this.responses.length === 0) return 0;
        const correct = this.responses.filter(r => r).length;
        return correct / this.responses.length;
    }

    /**
     * Get current state
     */
    getState(): StaircaseState {
        return { ...this.state };
    }

    /**
     * Get reversal levels
     */
    getReversalLevels(): number[] {
        return [...this.state.reversals];
    }

    /**
     * Reset the staircase
     */
    reset(): void {
        this.state = this.createInitialState();
        this.responses = [];
    }
}
