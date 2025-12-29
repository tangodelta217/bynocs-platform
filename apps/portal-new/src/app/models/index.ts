/**
 * BYNOCS Portal - Data Models
 */

export interface Patient {
    id: string;
    orgId: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    dateOfBirth?: string;
    gender?: 'male' | 'female' | 'other';
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreatePatientDto {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    dateOfBirth?: string;
    gender?: 'male' | 'female' | 'other';
}

export type SessionStatus = 'created' | 'running' | 'completed' | 'failed' | 'cancelled';
export type SessionType = 'diagnostic' | 'therapy';

export interface Session {
    id: string;
    orgId: string;
    patientId: string;
    activityId: string;
    type: SessionType;
    status: SessionStatus;
    settings: Record<string, unknown>;
    results?: Record<string, unknown>;
    sessionToken?: string;
    startedAt?: string;
    completedAt?: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateSessionDto {
    patientId: string;
    activityId: string;
    type: SessionType;
    settings?: Record<string, unknown>;
}

export interface QuestionnaireResponse {
    id: string;
    patientId: string;
    questionnaireId: string;
    totalScore: number;
    normalizedScore: number;
    interpretation: string;
    categoryScores: Record<string, number>;
    createdAt: string;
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
    questionnaires: QuestionnaireResponse[];
    diagnostics: DiagnosticResult[];
    recommendations: string[];
}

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

export interface Activity {
    id: string;
    name: string;
    type: 'diagnostic' | 'therapy';
    description: string;
}

export const AVAILABLE_ACTIVITIES: Activity[] = [
    { id: 'heterophoria', name: 'Heterophoria Test', type: 'diagnostic', description: 'Eye alignment assessment' },
    { id: 'stereopsis', name: 'Stereopsis Test', type: 'diagnostic', description: 'Depth perception assessment' },
    { id: 'vergence', name: 'Vergence Range', type: 'diagnostic', description: 'Convergence/divergence range' },
];

// Re-export calibration types
export * from './calibration';
