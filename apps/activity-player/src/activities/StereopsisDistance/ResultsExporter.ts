/**
 * BYNOCS - Results Exporter
 * Export test results to JSON/CSV
 */

import { TestResults, TrialData, QualityFlag } from './types';

export class ResultsExporter {

    /**
     * Export full results to JSON
     */
    static toJSON(results: TestResults): string {
        return JSON.stringify(results, null, 2);
    }

    /**
     * Export trials to CSV (trial-by-trial)
     */
    static toCSV(trials: TrialData[]): string {
        const headers = [
            'trialIndex',
            'timestamp',
            'phase',
            'targetLocation',
            'disparityArcsecRequested',
            'disparityArcsecEffective',
            'disparityPx',
            'userResponse',
            'correct',
            'rtMs',
            'isCatch',
            'seed'
        ].join(',');

        const rows = trials.map(trial => [
            trial.trialIndex,
            trial.timestamp,
            trial.phase,
            trial.targetLocation,
            trial.disparityArcsecRequested.toFixed(2),
            trial.disparityArcsecEffective.toFixed(2),
            trial.disparityPx,
            trial.userResponse || 'null',
            trial.correct ? 1 : 0,
            trial.rtMs ?? 'null',
            trial.isCatch ? 1 : 0,
            trial.seed
        ].join(','));

        return [headers, ...rows].join('\n');
    }

    /**
     * Generate quality assessment
     */
    static assessQuality(
        trials: TrialData[],
        thresholdArcsec: number,
        reversalLevels: number[],
        calibrationExists: boolean,
        distanceConfirmed: boolean,
        fusionPassed: boolean
    ): { flags: QualityFlag[]; score: number } {
        const flags: QualityFlag[] = [];

        // Calibration check
        if (!calibrationExists) {
            flags.push('NO_CALIBRATION');
        }

        // Distance confirmation
        if (!distanceConfirmed) {
            flags.push('DISTANCE_NOT_CONFIRMED');
        }

        // Fusion check
        if (!fusionPassed) {
            flags.push('FUSION_FAIL');
        }

        // Catch trial accuracy (should be ~25% for 4AFC)
        const catchTrials = trials.filter(t => t.isCatch);
        if (catchTrials.length > 0) {
            const catchCorrect = catchTrials.filter(t => t.correct).length;
            const catchAccuracy = catchCorrect / catchTrials.length;
            if (catchAccuracy > 0.40) {
                flags.push('HIGH_CATCH_ACCURACY');
            }
        }

        // Lapse rate (timeouts or very fast responses)
        const testTrials = trials.filter(t => t.phase === 'test');
        const timeouts = testTrials.filter(t => t.rtMs === null || t.rtMs > 2800).length;
        const fastResponses = testTrials.filter(t => t.rtMs !== null && t.rtMs < 150).length;

        if (timeouts / testTrials.length > 0.15) {
            flags.push('HIGH_LAPSE_RATE');
        }
        if (fastResponses / testTrials.length > 0.2) {
            flags.push('FAST_RESPONSES');
        }

        // Low overall accuracy
        const correct = testTrials.filter(t => t.correct).length;
        const accuracy = correct / testTrials.length;
        if (accuracy < 0.3) {
            flags.push('LOW_ACCURACY');
        }

        // Inconsistency in reversals
        if (reversalLevels.length >= 4) {
            const mean = reversalLevels.reduce((a, b) => a + b, 0) / reversalLevels.length;
            const variance = reversalLevels.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / reversalLevels.length;
            const sd = Math.sqrt(variance);
            if (sd > 0.4) { // High variability in log units
                flags.push('INCONSISTENT');
            }
        }

        // Calculate quality score (100 = perfect, 0 = many issues)
        const baseScore = 100;
        const flagPenalties: { [key in QualityFlag]: number } = {
            'NO_CALIBRATION': 30,
            'DISTANCE_NOT_CONFIRMED': 15,
            'FUSION_FAIL': 25,
            'HIGH_CATCH_ACCURACY': 20,
            'HIGH_LAPSE_RATE': 15,
            'INCONSISTENT': 10,
            'LOW_ACCURACY': 15,
            'FAST_RESPONSES': 10,
        };

        const totalPenalty = flags.reduce((sum, flag) => sum + flagPenalties[flag], 0);
        const score = Math.max(0, baseScore - totalPenalty);

        return { flags, score };
    }

    /**
     * Calculate RT statistics
     */
    static calculateRTStats(trials: TrialData[]): { mean: number; median: number } {
        const rts = trials
            .map(t => t.rtMs)
            .filter((rt): rt is number => rt !== null && rt > 0);

        if (rts.length === 0) {
            return { mean: 0, median: 0 };
        }

        const mean = rts.reduce((a, b) => a + b, 0) / rts.length;

        const sorted = [...rts].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        const median = sorted.length % 2 !== 0
            ? sorted[mid]
            : (sorted[mid - 1] + sorted[mid]) / 2;

        return { mean, median };
    }

    /**
     * Create download link for data
     */
    static downloadFile(content: string, filename: string, mimeType: string): void {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    /**
     * Download results as JSON
     */
    static downloadJSON(results: TestResults, patientId?: string): void {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `stereopsis_distance_${patientId || 'unknown'}_${timestamp}.json`;
        this.downloadFile(this.toJSON(results), filename, 'application/json');
    }

    /**
     * Download trials as CSV
     */
    static downloadCSV(trials: TrialData[], patientId?: string): void {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `stereopsis_distance_trials_${patientId || 'unknown'}_${timestamp}.csv`;
        this.downloadFile(this.toCSV(trials), filename, 'text/csv');
    }
}
