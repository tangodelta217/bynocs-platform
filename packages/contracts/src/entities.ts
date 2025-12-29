/**
 * BYNOCS Clone - Entity Definitions
 * Core domain entities for the clinical vision platform
 */

// ============================================================
// Common Types
// ============================================================

export type UUID = string;
export type ISODateString = string;
export type Locale = 'en-US' | 'es-ES' | 'fr-FR' | 'it-IT' | 'de-DE' | 'pt-PT' | 'pt-BR';

export interface Timestamps {
    createdAt: ISODateString;
    updatedAt: ISODateString;
}

export interface Address {
    street?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
}

// ============================================================
// Multi-tenancy & Auth
// ============================================================

export interface Organization extends Timestamps {
    id: UUID;
    name: string;
    slug: string;
    defaultLocale: Locale;
    enabledLocales: Locale[];
    settings: OrganizationSettings;
    isActive: boolean;
}

export interface OrganizationSettings {
    features: {
        diagnosticsAniseikonia: boolean;
        diagnosticsEom: boolean;
        reportsPdfExport: boolean;
        i18nLanguageSwitcher: boolean;
    };
    branding?: {
        logoUrl?: string;
        primaryColor?: string;
    };
}

export type UserRole = 'admin' | 'consultant' | 'therapist' | 'patient';

export interface User extends Timestamps {
    id: UUID;
    orgId: UUID;
    email: string;
    passwordHash?: string; // Not exposed in API responses
    firstName: string;
    lastName: string;
    role: UserRole;
    preferredLocale?: Locale;
    isActive: boolean;
    lastLoginAt?: ISODateString;
}

export interface RefreshToken {
    id: UUID;
    userId: UUID;
    tokenHash: string;
    expiresAt: ISODateString;
    isRevoked: boolean;
    createdAt: ISODateString;
}

// ============================================================
// Patients & Clinical
// ============================================================

export type Gender = 'male' | 'female' | 'other';
export type PatientStatus = 'active' | 'inactive';
export type CorrectionType = 'glasses' | 'contact' | 'unaided';

export interface Patient extends Timestamps {
    id: UUID;
    orgId: UUID;
    primaryConsultantId: UUID;
    firstName: string;
    lastName: string;
    dateOfBirth: string; // YYYY-MM-DD
    gender: Gender;
    email?: string;
    phone?: string;
    address?: Address;
    status: PatientStatus;
    preferredLocale?: Locale;
}

export interface EyeRefraction {
    sph: number;
    cyl: number;
    axis: number;
    add?: number;
}

export interface Refraction {
    right: EyeRefraction;
    left: EyeRefraction;
}

export interface EyeVisualAcuity {
    notation: string; // e.g., "6/6" or "20/20"
    logMAR?: number;
}

export interface VisualAcuity {
    right: EyeVisualAcuity;
    left: EyeVisualAcuity;
}

export interface ClinicalFindings extends Timestamps {
    id: UUID;
    patientId: UUID;
    ipd?: number; // Interpupillary distance in mm
    correctionType?: CorrectionType;
    refractionDistance?: Refraction;
    refractionNear?: Refraction;
    visualAcuityDistance?: VisualAcuity;
    visualAcuityNear?: VisualAcuity;
    diagnosisRight?: string;
    diagnosisLeft?: string;
    checkedById?: UUID;
    verifiedById?: UUID;
    checkedAt?: ISODateString;
    verifiedAt?: ISODateString;
}

// ============================================================
// Diagnostics
// ============================================================

export type DiagnosticPackageId = 'lite' | 'comprehensive';

export interface DiagnosticPackage {
    id: DiagnosticPackageId;
    name: string;
    licenseCost: number;
    activityIds: string[];
}

export type DiagnosticRunStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

export interface DiagnosticRun {
    id: UUID;
    patientId: UUID;
    startedById: UUID;
    packageId: DiagnosticPackageId;
    status: DiagnosticRunStatus;
    localeUsed: Locale;
    startedAt: ISODateString;
    completedAt?: ISODateString;
    createdAt: ISODateString;
}

export type TestResultStatus = 'pending' | 'completed' | 'skipped';

export interface DiagnosticTestResult {
    id: UUID;
    runId: UUID;
    activityId: string;
    status: TestResultStatus;
    settings?: Record<string, unknown>;
    result?: Record<string, unknown>; // Schema per activity
    durationSeconds?: number;
    completedAt?: ISODateString;
    createdAt: ISODateString;
}

export interface QuestionnaireResponse {
    id: UUID;
    runId: UUID;
    responses: QuestionnaireItem[];
    asthenopiaScore?: number;
    completedAt?: ISODateString;
    createdAt: ISODateString;
}

export interface QuestionnaireItem {
    questionId: string;
    value: number; // Likert scale 0-4
}

// ============================================================
// Therapy
// ============================================================

export type TherapySessionStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

export interface TherapySession {
    id: UUID;
    patientId: UUID;
    startedById: UUID;
    activityId: string;
    status: TherapySessionStatus;
    localeUsed: Locale;
    startedAt: ISODateString;
    completedAt?: ISODateString;
    createdAt: ISODateString;
}

export interface TherapyGameResult {
    id: UUID;
    sessionId: UUID;
    settings?: Record<string, unknown>;
    result?: Record<string, unknown>;
    score?: number;
    level?: number;
    finalLogMAR?: number;
    durationSeconds?: number;
    completedAt?: ISODateString;
    createdAt: ISODateString;
}

// ============================================================
// Licensing
// ============================================================

export interface LicenseWallet {
    id: UUID;
    orgId: UUID;
    balance: number;
    reserved: number;
    updatedAt: ISODateString;
    createdAt: ISODateString;
}

export type LicenseTransactionType = 'credit' | 'debit' | 'reserve' | 'release' | 'refund';

export interface LicenseTransaction {
    id: UUID;
    walletId: UUID;
    type: LicenseTransactionType;
    amount: number;
    reason: string;
    correlationId?: UUID; // runId or sessionId
    actorUserId: UUID;
    createdAt: ISODateString;
}

// ============================================================
// Calibration
// ============================================================

export interface ColorCalibration {
    leftEye: {
        color: string; // Hex color
        intensity: number; // 0-255
    };
    rightEye: {
        color: string;
        intensity: number;
    };
}

export interface CalibrationProfile extends Timestamps {
    id: UUID;
    patientId?: UUID;
    userId?: UUID;
    name: string;
    pixelsPerCm: number;
    vaNotation: '6/6' | '20/20';
    colorCalibration: ColorCalibration;
    isDefault: boolean;
}

// ============================================================
// Reports
// ============================================================

export interface DiagnosticReport {
    patientId: UUID;
    runId: UUID;
    generatedAt: ISODateString;
    localeUsed: Locale;
    clinicalFindings?: ClinicalFindings;
    questionnaireScore?: number;
    testResults: DiagnosticTestResult[];
}

export interface TherapeuticReport {
    patientId: UUID;
    sessions: TherapySession[];
    totalPlayTime: number;
    averageScore: number;
    logMARProgression: { date: string; logMAR: number }[];
}
