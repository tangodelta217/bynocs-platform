/**
 * BYNOCS Clone - Reports Service
 * Aggregates patient data into clinical reports
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from '../patients/entities/patient.entity';
import { Session, SessionStatus } from '../sessions/entities/session.entity';
import { QuestionnaireResponse } from '../questionnaire/entities/questionnaire-response.entity';

// Reference ranges for diagnostic tests
const REFERENCE_RANGES = {
    heterophoria: {
        horizontal: { min: -2, max: 2, unit: 'Δ' },
        vertical: { min: -1, max: 1, unit: 'Δ' },
    },
    stereopsis: {
        threshold: { min: 20, max: 40, unit: 'arc sec' },
    },
    vergence: {
        convergence: { min: 25, max: 45, unit: 'Δ' },
        divergence: { min: 6, max: 12, unit: 'Δ' },
    },
    asthenopia: {
        score: { min: 0, max: 20, unit: '%' },
    },
};

// Types
export interface DiagnosticResult {
    activityId: string;
    activityName: string;
    completedAt: string;
    results: Record<string, unknown>;
    metrics: MetricResult[];
    overallStatus: 'normal' | 'borderline' | 'abnormal';
}

export interface MetricResult {
    name: string;
    value: number | string;
    unit: string;
    referenceRange: string;
    status: 'normal' | 'borderline' | 'abnormal';
}

export interface QuestionnaireResult {
    completedAt: string;
    questionnaireId: string;
    totalScore: number;
    normalizedScore: number;
    interpretation: string;
    categoryScores: Record<string, number>;
}

export interface PatientReport {
    generatedAt: string;
    patient: {
        id: string;
        name: string;
        email: string;
        dateOfBirth?: string;
        gender?: string;
    };
    summary: {
        totalDiagnostics: number;
        totalTherapySessions: number;
        lastVisit: string | null;
        overallStatus: 'normal' | 'needs_attention' | 'requires_intervention';
    };
    questionnaires: QuestionnaireResult[];
    diagnostics: DiagnosticResult[];
    recommendations: string[];
}

@Injectable()
export class ReportsService {
    constructor(
        @InjectRepository(Patient)
        private patientsRepo: Repository<Patient>,
        @InjectRepository(Session)
        private sessionsRepo: Repository<Session>,
        @InjectRepository(QuestionnaireResponse)
        private questionnaireRepo: Repository<QuestionnaireResponse>,
    ) { }

    /**
     * Generate comprehensive patient report
     */
    async getPatientReport(orgId: string, patientId: string): Promise<PatientReport> {
        // Fetch patient
        const patient = await this.patientsRepo.findOne({
            where: { id: patientId, orgId },
        });
        if (!patient) {
            throw new NotFoundException(`Patient ${patientId} not found`);
        }

        // Fetch completed sessions
        const sessions = await this.sessionsRepo.find({
            where: { patientId, orgId, status: SessionStatus.COMPLETED },
            order: { completedAt: 'DESC' },
        });

        // Fetch questionnaire responses
        const questionnaires = await this.questionnaireRepo.find({
            where: { patientId, orgId },
            order: { createdAt: 'DESC' },
        });

        // Process diagnostics
        const diagnostics = sessions
            .filter(s => s.type === 'diagnostic')
            .map(s => this.processSessionResults(s));

        // Process questionnaires
        const questionnaireResults = questionnaires.map(q => ({
            completedAt: q.createdAt.toISOString(),
            questionnaireId: q.questionnaireId,
            totalScore: q.totalScore,
            normalizedScore: q.normalizedScore,
            interpretation: q.interpretation,
            categoryScores: q.categoryScores,
        }));

        // Calculate summary
        const lastSession = sessions[0];
        const abnormalCount = diagnostics.filter(d => d.overallStatus === 'abnormal').length;
        const borderlineCount = diagnostics.filter(d => d.overallStatus === 'borderline').length;

        let overallStatus: 'normal' | 'needs_attention' | 'requires_intervention' = 'normal';
        if (abnormalCount > 0) {
            overallStatus = 'requires_intervention';
        } else if (borderlineCount > 0) {
            overallStatus = 'needs_attention';
        }

        // Generate recommendations
        const recommendations = this.generateRecommendations(diagnostics, questionnaireResults);

        return {
            generatedAt: new Date().toISOString(),
            patient: {
                id: patient.id,
                name: `${patient.firstName} ${patient.lastName}`,
                email: patient.email,
                dateOfBirth: patient.dateOfBirth?.toISOString().split('T')[0],
                gender: patient.gender,
            },
            summary: {
                totalDiagnostics: diagnostics.length,
                totalTherapySessions: sessions.filter(s => s.type === 'therapy').length,
                lastVisit: lastSession?.completedAt?.toISOString() || null,
                overallStatus,
            },
            questionnaires: questionnaireResults,
            diagnostics,
            recommendations,
        };
    }

    /**
     * Process session results into diagnostic report format
     */
    private processSessionResults(session: Session): DiagnosticResult {
        const results = session.results || {};
        const activityId = session.activityId;

        const metrics = this.extractMetrics(activityId, results);
        const overallStatus = this.calculateOverallStatus(metrics);

        return {
            activityId,
            activityName: this.getActivityName(activityId),
            completedAt: session.completedAt?.toISOString() || '',
            results,
            metrics,
            overallStatus,
        };
    }

    /**
     * Extract metrics and compare to reference ranges
     */
    private extractMetrics(activityId: string, results: Record<string, unknown>): MetricResult[] {
        const metrics: MetricResult[] = [];

        if (activityId === 'heterophoria') {
            const h = (results.horizontalDeviation as number) || 0;
            const v = (results.verticalDeviation as number) || 0;
            const ref = REFERENCE_RANGES.heterophoria;

            metrics.push({
                name: 'Horizontal Deviation',
                value: h,
                unit: ref.horizontal.unit,
                referenceRange: `${ref.horizontal.min} to ${ref.horizontal.max}`,
                status: this.getStatus(h, ref.horizontal.min, ref.horizontal.max),
            });

            metrics.push({
                name: 'Vertical Deviation',
                value: v,
                unit: ref.vertical.unit,
                referenceRange: `${ref.vertical.min} to ${ref.vertical.max}`,
                status: this.getStatus(v, ref.vertical.min, ref.vertical.max),
            });

            if (results.diagnosis) {
                metrics.push({
                    name: 'Diagnosis',
                    value: results.diagnosis as string,
                    unit: '',
                    referenceRange: 'Orthophoria',
                    status: (results.diagnosis as string).includes('Normal') ? 'normal' : 'abnormal',
                });
            }
        }

        // Add score if present
        if (typeof results.score === 'number') {
            metrics.push({
                name: 'Test Score',
                value: results.score,
                unit: '%',
                referenceRange: '80 - 100',
                status: results.score >= 80 ? 'normal' : results.score >= 60 ? 'borderline' : 'abnormal',
            });
        }

        return metrics;
    }

    /**
     * Determine status based on reference range
     */
    private getStatus(value: number, min: number, max: number): 'normal' | 'borderline' | 'abnormal' {
        if (value >= min && value <= max) {
            return 'normal';
        }
        // Borderline: within 50% of the range beyond limits
        const range = max - min;
        const borderlineMin = min - range * 0.5;
        const borderlineMax = max + range * 0.5;
        if (value >= borderlineMin && value <= borderlineMax) {
            return 'borderline';
        }
        return 'abnormal';
    }

    /**
     * Calculate overall status from metrics
     */
    private calculateOverallStatus(metrics: MetricResult[]): 'normal' | 'borderline' | 'abnormal' {
        if (metrics.some(m => m.status === 'abnormal')) {
            return 'abnormal';
        }
        if (metrics.some(m => m.status === 'borderline')) {
            return 'borderline';
        }
        return 'normal';
    }

    /**
     * Get human-readable activity name
     */
    private getActivityName(activityId: string): string {
        const names: Record<string, string> = {
            heterophoria: 'Heterophoria/Tropia Test',
            stereopsis: 'Stereopsis Assessment',
            vergence: 'Vergence Range Test',
            accommodation: 'Accommodation Test',
        };
        return names[activityId] || activityId;
    }

    /**
     * Generate recommendations based on results
     */
    private generateRecommendations(
        diagnostics: DiagnosticResult[],
        questionnaires: QuestionnaireResult[],
    ): string[] {
        const recommendations: string[] = [];

        // Check diagnostics
        for (const diag of diagnostics) {
            if (diag.overallStatus === 'abnormal') {
                if (diag.activityId === 'heterophoria') {
                    recommendations.push('Consider vision therapy for eye alignment issues');
                }
            }
        }

        // Check questionnaires
        const latestQ = questionnaires[0];
        if (latestQ) {
            if (latestQ.interpretation === 'moderate' || latestQ.interpretation === 'severe') {
                recommendations.push('Patient reports significant visual symptoms - consider comprehensive evaluation');
            }
            if (latestQ.categoryScores?.headache > 50) {
                recommendations.push('Frequent headaches reported - evaluate for convergence insufficiency');
            }
        }

        // Default if no issues
        if (recommendations.length === 0) {
            recommendations.push('Continue regular visual hygiene practices');
            recommendations.push('Schedule follow-up in 6 months');
        }

        return recommendations;
    }
}
