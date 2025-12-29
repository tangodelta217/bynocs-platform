/**
 * BYNOCS Clone - API DTOs (Data Transfer Objects)
 * Request and response types for the REST API
 */

import type {
    UUID,
    ISODateString,
    Locale,
    UserRole,
    Gender,
    PatientStatus,
    CorrectionType,
    DiagnosticPackageId,
    DiagnosticRunStatus,
    TestResultStatus,
    TherapySessionStatus,
    LicenseTransactionType,
    Refraction,
    VisualAcuity,
    ColorCalibration,
    Address,
} from './entities';

// ============================================================
// Common
// ============================================================

export interface PaginationParams {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

export interface ApiError {
    statusCode: number;
    errorCode: string;
    message: string;
    details?: Record<string, unknown>;
    timestamp: ISODateString;
}

// ============================================================
// Auth
// ============================================================

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    user: UserResponse;
}

export interface RefreshTokenRequest {
    refreshToken: string;
}

export interface RefreshTokenResponse {
    accessToken: string;
    expiresIn: number;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}

export interface ResetPasswordRequest {
    email: string;
}

// ============================================================
// Users
// ============================================================

export interface UserResponse {
    id: UUID;
    orgId: UUID;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    preferredLocale?: Locale;
    isActive: boolean;
    lastLoginAt?: ISODateString;
    createdAt: ISODateString;
}

export interface CreateUserRequest {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    preferredLocale?: Locale;
}

export interface UpdateUserRequest {
    firstName?: string;
    lastName?: string;
    preferredLocale?: Locale;
    isActive?: boolean;
}

export interface UserPreferencesRequest {
    preferredLocale?: Locale;
}

// ============================================================
// Patients
// ============================================================

export interface PatientResponse {
    id: UUID;
    orgId: UUID;
    primaryConsultantId: UUID;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    gender: Gender;
    email?: string;
    phone?: string;
    address?: Address;
    status: PatientStatus;
    preferredLocale?: Locale;
    createdAt: ISODateString;
    updatedAt: ISODateString;
    // Computed fields
    lastDiagnosticAt?: ISODateString;
    lastTherapyAt?: ISODateString;
}

export interface CreatePatientRequest {
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    gender: Gender;
    email?: string;
    phone?: string;
    address?: Address;
    primaryConsultantId?: UUID;
    preferredLocale?: Locale;
}

export interface UpdatePatientRequest {
    firstName?: string;
    lastName?: string;
    dateOfBirth?: string;
    gender?: Gender;
    email?: string;
    phone?: string;
    address?: Address;
    primaryConsultantId?: UUID;
    status?: PatientStatus;
    preferredLocale?: Locale;
}

export interface PatientListParams extends PaginationParams {
    status?: PatientStatus;
    search?: string;
    consultantId?: UUID;
}

// ============================================================
// Clinical Findings
// ============================================================

export interface ClinicalFindingsResponse {
    id: UUID;
    patientId: UUID;
    ipd?: number;
    correctionType?: CorrectionType;
    refractionDistance?: Refraction;
    refractionNear?: Refraction;
    visualAcuityDistance?: VisualAcuity;
    visualAcuityNear?: VisualAcuity;
    diagnosisRight?: string;
    diagnosisLeft?: string;
    checkedBy?: UserResponse;
    verifiedBy?: UserResponse;
    checkedAt?: ISODateString;
    verifiedAt?: ISODateString;
    createdAt: ISODateString;
    updatedAt: ISODateString;
}

export interface UpdateClinicalFindingsRequest {
    ipd?: number;
    correctionType?: CorrectionType;
    refractionDistance?: Refraction;
    refractionNear?: Refraction;
    visualAcuityDistance?: VisualAcuity;
    visualAcuityNear?: VisualAcuity;
    diagnosisRight?: string;
    diagnosisLeft?: string;
}

export interface VerifyClinicalFindingsRequest {
    action: 'check' | 'verify';
}

// ============================================================
// Diagnostics
// ============================================================

export interface StartDiagnosticRequest {
    patientId: UUID;
    packageId: DiagnosticPackageId;
}

export interface DiagnosticRunResponse {
    id: UUID;
    patientId: UUID;
    startedBy: UserResponse;
    packageId: DiagnosticPackageId;
    status: DiagnosticRunStatus;
    localeUsed: Locale;
    startedAt: ISODateString;
    completedAt?: ISODateString;
    testResults: DiagnosticTestResultResponse[];
    questionnaire?: QuestionnaireResponseDto;
}

export interface DiagnosticTestResultResponse {
    id: UUID;
    activityId: string;
    activityName: string;
    status: TestResultStatus;
    settings?: Record<string, unknown>;
    result?: Record<string, unknown>;
    durationSeconds?: number;
    completedAt?: ISODateString;
}

export interface SubmitTestResultRequest {
    settings: Record<string, unknown>;
    result: Record<string, unknown>;
    durationSeconds: number;
}

export interface QuestionnaireResponseDto {
    responses: { questionId: string; value: number }[];
    asthenopiaScore?: number;
    completedAt?: ISODateString;
}

export interface SubmitQuestionnaireRequest {
    responses: { questionId: string; value: number }[];
}

// ============================================================
// Therapy
// ============================================================

export interface StartTherapyRequest {
    patientId: UUID;
    activityId: string;
}

export interface TherapySessionResponse {
    id: UUID;
    patientId: UUID;
    startedBy: UserResponse;
    activityId: string;
    activityName: string;
    status: TherapySessionStatus;
    localeUsed: Locale;
    startedAt: ISODateString;
    completedAt?: ISODateString;
    result?: TherapyGameResultResponse;
}

export interface TherapyGameResultResponse {
    score?: number;
    level?: number;
    finalLogMAR?: number;
    durationSeconds?: number;
    metrics?: Record<string, unknown>;
}

export interface SubmitTherapyResultRequest {
    settings: Record<string, unknown>;
    result: Record<string, unknown>;
    score?: number;
    level?: number;
    finalLogMAR?: number;
    durationSeconds: number;
}

// ============================================================
// Licensing
// ============================================================

export interface LicenseBalanceResponse {
    balance: number;
    reserved: number;
    available: number;
}

export interface LicenseTransactionResponse {
    id: UUID;
    type: LicenseTransactionType;
    amount: number;
    reason: string;
    correlationId?: UUID;
    actor: UserResponse;
    createdAt: ISODateString;
}

export interface AddLicensesRequest {
    amount: number;
    reason: string;
}

// ============================================================
// Calibration
// ============================================================

export interface CalibrationProfileResponse {
    id: UUID;
    patientId?: UUID;
    userId?: UUID;
    name: string;
    pixelsPerCm: number;
    vaNotation: '6/6' | '20/20';
    colorCalibration: ColorCalibration;
    isDefault: boolean;
    createdAt: ISODateString;
    updatedAt: ISODateString;
}

export interface SaveCalibrationProfileRequest {
    name: string;
    pixelsPerCm: number;
    vaNotation: '6/6' | '20/20';
    colorCalibration: ColorCalibration;
    isDefault?: boolean;
}

// ============================================================
// Reports
// ============================================================

export interface DiagnosticReportResponse {
    patientId: UUID;
    patient: PatientResponse;
    runId: UUID;
    run: DiagnosticRunResponse;
    generatedAt: ISODateString;
    clinicalFindings?: ClinicalFindingsResponse;
    questionnaireScore?: number;
}

export interface TherapeuticReportResponse {
    patientId: UUID;
    patient: PatientResponse;
    sessions: TherapySessionResponse[];
    totalPlayTimeMinutes: number;
    averageScore: number;
    logMARProgression: { date: string; logMAR: number }[];
}

export interface ExportReportRequest {
    format: 'pdf';
    locale?: Locale;
}

// ============================================================
// Activity Session Token
// ============================================================

export interface ActivitySessionTokenPayload {
    sub: UUID; // userId
    org: UUID; // orgId
    pat: UUID; // patientId
    run?: UUID; // runId (diagnostic)
    ses?: UUID; // sessionId (therapy)
    act: string; // activityId
    loc: Locale; // locale
    exp: number;
    iat: number;
}

export interface CreateActivitySessionRequest {
    patientId: UUID;
    activityId: string;
    runId?: UUID; // For diagnostics
    sessionId?: UUID; // For therapy
}

export interface ActivitySessionResponse {
    sessionToken: string;
    activityUrl: string;
    expiresAt: ISODateString;
}

// ============================================================
// Tenant Config
// ============================================================

export interface TenantConfigResponse {
    orgId: UUID;
    name: string;
    defaultLocale: Locale;
    enabledLocales: Locale[];
    features: {
        diagnosticsAniseikonia: boolean;
        diagnosticsEom: boolean;
        reportsPdfExport: boolean;
        i18nLanguageSwitcher: boolean;
    };
}
