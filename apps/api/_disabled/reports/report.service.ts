/**
 * BYNOCS Clone - Report Service
 * Aggregates diagnostic and therapy data for comprehensive reports
 */

import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { DiagnosticRun } from '../diagnostics/entities/diagnostic-run.entity';
import { DiagnosticTestResult } from '../diagnostics/entities/diagnostic-test-result.entity';
import { TherapySession } from '../therapy/entities/therapy-session.entity';
import { Patient } from '../patients/entities/patient.entity';
import { REFERENCE_RANGES, getReferenceRange, interpretResult } from './reference-ranges';

export interface ReportData {
    patient: PatientInfo;
    generatedAt: string;
    diagnostics: DiagnosticReportSection;
    therapy: TherapyReportSection;
    summary: ReportSummary;
}

interface PatientInfo {
    id: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    gender: string;
    email?: string;
}

interface DiagnosticReportSection {
    runs: DiagnosticRunReport[];
    latestResults: Record<string, DiagnosticTestReport>;
    visualAcuity?: VisualAcuityData;
    asthenopiaScore?: number;
}

interface DiagnosticRunReport {
    id: string;
    date: string;
    packageId: string;
    status: string;
    testResults: DiagnosticTestReport[];
}

interface DiagnosticTestReport {
    activityId: string;
    activityName: string;
    status: 'completed' | 'pending' | 'skipped';
    result?: Record<string, unknown>;
    interpretation?: string;
    referenceRange?: string;
    withinNormal?: boolean;
}

interface VisualAcuityData {
    rightEye: string;
    leftEye: string;
    binocular: string;
    notation: '6/6' | '20/20';
}

interface TherapyReportSection {
    totalSessions: number;
    totalMinutes: number;
    sessions: TherapySessionReport[];
    progressSummary: TherapyProgressSummary;
}

interface TherapySessionReport {
    id: string;
    date: string;
    gameId: string;
    gameName: string;
    durationMinutes: number;
    startLevel: number;
    finalLevel: number;
    score: number;
    contrastBalance: number;
}

interface TherapyProgressSummary {
    averageSessionDuration: number;
    levelImprovement: number;
    contrastBalanceTrend: 'improving' | 'stable' | 'declining';
    suppressionEventsTrend: 'improving' | 'stable' | 'declining';
}

interface ReportSummary {
    overallStatus: 'normal' | 'abnormal' | 'mixed';
    keyFindings: string[];
    recommendations: string[];
}

const ACTIVITY_NAMES: Record<string, string> = {
    'heterophoria': 'Heterophoria / Tropia',
    'accommodation': 'Accommodation Functions',
    'vergence-divergence': 'Fusional Vergence - Divergence',
    'vergence-convergence': 'Fusional Vergence - Convergence',
    'w4dt': 'Worth 4 Dot Test (W4DT)',
    'colour-vision': 'Colour Vision',
    'stereopsis-near': 'Near Stereopsis',
    'stereopsis-distance': 'Distance Stereopsis',
    'visual-functions': 'Visual Functions',
    'eye-movements-saccades': 'Eye Movements - Saccades',
    'eye-movements-pursuits': 'Eye Movements - Pursuits',
    'visual-memory': 'Visual Memory',
    'aniseikonia': 'Aniseikonia',
    'eom-function': 'EOM Function',
};

const GAME_NAMES: Record<string, string> = {
    'dichoptic-breakout': 'Dichoptic Breakout',
    'dichoptic-tetris': 'Dichoptic Tetris',
    'vergence-space': 'Vergence Space',
    'anti-suppression-game': 'Anti-Suppression Training',
};

@Injectable()
export class ReportService {
    constructor(
        @InjectRepository(DiagnosticRun)
        private runRepository: Repository<DiagnosticRun>,
        @InjectRepository(DiagnosticTestResult)
        private testResultRepository: Repository<DiagnosticTestResult>,
        @InjectRepository(TherapySession)
        private therapyRepository: Repository<TherapySession>,
        @InjectRepository(Patient)
        private patientRepository: Repository<Patient>,
    ) { }

    async generateReport(patientId: string, orgId: string): Promise<ReportData> {
        // Get patient
        const patient = await this.patientRepository.findOne({
            where: { id: patientId, orgId },
        });

        if (!patient) {
            throw new BadRequestException('Patient not found');
        }

        // Get diagnostic data
        const diagnosticRuns = await this.runRepository.find({
            where: { patientId, orgId },
            relations: ['testResults'],
            order: { createdAt: 'DESC' },
        });

        // Get therapy data
        const therapySessions = await this.therapyRepository.find({
            where: { patientId, orgId, status: 'completed' },
            order: { createdAt: 'DESC' },
        });

        // Build report sections
        const diagnostics = this.buildDiagnosticSection(diagnosticRuns);
        const therapy = this.buildTherapySection(therapySessions);
        const summary = this.buildSummary(diagnostics, therapy);

        return {
            patient: {
                id: patient.id,
                firstName: patient.firstName,
                lastName: patient.lastName,
                dateOfBirth: patient.dateOfBirth,
                gender: patient.gender,
                email: patient.email ?? undefined,
            },
            generatedAt: new Date().toISOString(),
            diagnostics,
            therapy,
            summary,
        };
    }

    private buildDiagnosticSection(runs: DiagnosticRun[]): DiagnosticReportSection {
        const runReports: DiagnosticRunReport[] = runs.map((run) => ({
            id: run.id,
            date: run.createdAt.toISOString(),
            packageId: run.packageId,
            status: run.status,
            testResults: run.testResults.map((tr) => this.buildTestReport(tr)),
        }));

        // Get latest results for each test type
        const latestResults: Record<string, DiagnosticTestReport> = {};
        for (const run of runs) {
            for (const result of run.testResults) {
                if (result.status === 'completed' && !latestResults[result.activityId]) {
                    latestResults[result.activityId] = this.buildTestReport(result);
                }
            }
        }

        return {
            runs: runReports,
            latestResults,
            asthenopiaScore: this.calculateAsthenopiaScore(latestResults),
        };
    }

    private buildTestReport(result: DiagnosticTestResult): DiagnosticTestReport {
        const activityName = ACTIVITY_NAMES[result.activityId] || result.activityId;

        if (result.status !== 'completed') {
            return {
                activityId: result.activityId,
                activityName,
                status: result.status as 'pending' | 'skipped',
            };
        }

        const interpretation = interpretResult(result.activityId, result.result);
        const referenceRange = getReferenceRange(result.activityId);

        return {
            activityId: result.activityId,
            activityName,
            status: 'completed',
            result: result.result,
            interpretation: interpretation.text,
            referenceRange: referenceRange?.displayText,
            withinNormal: interpretation.withinNormal,
        };
    }

    private buildTherapySection(sessions: TherapySession[]): TherapyReportSection {
        const sessionReports: TherapySessionReport[] = sessions.map((s) => ({
            id: s.id,
            date: s.createdAt.toISOString(),
            gameId: s.gameId,
            gameName: GAME_NAMES[s.gameId] || s.gameId,
            durationMinutes: Math.round((s.actualDurationSeconds ?? 0) / 60),
            startLevel: s.startingLevel,
            finalLevel: s.finalLevel ?? s.startingLevel,
            score: s.result?.totalScore ?? 0,
            contrastBalance: s.finalContrastBalance ?? s.contrastBalance,
        }));

        const totalMinutes = sessions.reduce(
            (sum, s) => sum + (s.actualDurationSeconds ?? 0) / 60,
            0,
        );

        return {
            totalSessions: sessions.length,
            totalMinutes: Math.round(totalMinutes),
            sessions: sessionReports,
            progressSummary: this.calculateProgressSummary(sessions),
        };
    }

    private calculateProgressSummary(sessions: TherapySession[]): TherapyProgressSummary {
        if (sessions.length < 2) {
            return {
                averageSessionDuration: sessions[0]?.actualDurationSeconds
                    ? sessions[0].actualDurationSeconds / 60
                    : 0,
                levelImprovement: 0,
                contrastBalanceTrend: 'stable',
                suppressionEventsTrend: 'stable',
            };
        }

        const avgDuration = sessions.reduce(
            (sum, s) => sum + (s.actualDurationSeconds ?? 0),
            0,
        ) / sessions.length / 60;

        // Compare first and last 3 sessions
        const recent = sessions.slice(0, 3);
        const earlier = sessions.slice(-3);

        const recentLevel = recent.reduce((sum, s) => sum + (s.finalLevel ?? 1), 0) / recent.length;
        const earlierLevel = earlier.reduce((sum, s) => sum + (s.finalLevel ?? 1), 0) / earlier.length;

        const recentContrast = recent.reduce((sum, s) => sum + (s.finalContrastBalance ?? 0.5), 0) / recent.length;
        const earlierContrast = earlier.reduce((sum, s) => sum + (s.finalContrastBalance ?? 0.5), 0) / earlier.length;

        const recentSuppression = recent.reduce((sum, s) => sum + (s.result?.suppressionEvents ?? 0), 0) / recent.length;
        const earlierSuppression = earlier.reduce((sum, s) => sum + (s.result?.suppressionEvents ?? 0), 0) / earlier.length;

        return {
            averageSessionDuration: Math.round(avgDuration),
            levelImprovement: Math.round(recentLevel - earlierLevel),
            contrastBalanceTrend: this.getTrend(recentContrast, earlierContrast, true),
            suppressionEventsTrend: this.getTrend(recentSuppression, earlierSuppression, false),
        };
    }

    private getTrend(recent: number, earlier: number, higherIsBetter: boolean): 'improving' | 'stable' | 'declining' {
        const threshold = 0.1;
        const diff = recent - earlier;

        if (Math.abs(diff) < threshold) return 'stable';

        if (higherIsBetter) {
            return diff > 0 ? 'improving' : 'declining';
        } else {
            return diff < 0 ? 'improving' : 'declining';
        }
    }

    private calculateAsthenopiaScore(results: Record<string, DiagnosticTestReport>): number | undefined {
        // Simplified asthenopia scoring based on test results
        // Real implementation would use validated questionnaire
        let score = 0;
        let factors = 0;

        if (results['heterophoria']?.result) {
            const deviation = Math.abs(results['heterophoria'].result['horizontalDeviation'] as number || 0);
            score += Math.min(deviation * 2, 10);
            factors++;
        }

        if (results['vergence-divergence']?.result) {
            const breakPoint = results['vergence-divergence'].result['breakPoint'] as number || 0;
            if (breakPoint < 8) score += 5;
            factors++;
        }

        if (factors === 0) return undefined;
        return Math.round(score / factors * 10);
    }

    private buildSummary(
        diagnostics: DiagnosticReportSection,
        therapy: TherapyReportSection,
    ): ReportSummary {
        const keyFindings: string[] = [];
        const recommendations: string[] = [];
        let abnormalCount = 0;
        let totalTests = 0;

        // Analyze diagnostic results
        for (const [activityId, result] of Object.entries(diagnostics.latestResults)) {
            if (result.status === 'completed') {
                totalTests++;
                if (result.withinNormal === false) {
                    abnormalCount++;
                    keyFindings.push(`${result.activityName}: ${result.interpretation}`);
                }
            }
        }

        // Analyze therapy progress
        if (therapy.totalSessions > 0) {
            keyFindings.push(`Completed ${therapy.totalSessions} therapy sessions (${therapy.totalMinutes} min total)`);

            if (therapy.progressSummary.levelImprovement > 0) {
                keyFindings.push(`Level improvement: +${therapy.progressSummary.levelImprovement}`);
            }
        }

        // Generate recommendations
        if (abnormalCount > 0) {
            recommendations.push('Continue with prescribed therapy regimen');
        }
        if (therapy.progressSummary.suppressionEventsTrend === 'declining') {
            recommendations.push('Consider increasing anti-suppression training frequency');
        }
        if (therapy.totalSessions < 10) {
            recommendations.push('Recommend minimum 10 therapy sessions for optimal results');
        }

        // Determine overall status
        let overallStatus: 'normal' | 'abnormal' | 'mixed' = 'normal';
        if (abnormalCount > 0) {
            overallStatus = abnormalCount === totalTests ? 'abnormal' : 'mixed';
        }

        return {
            overallStatus,
            keyFindings,
            recommendations,
        };
    }
}
