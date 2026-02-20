/**
 * BYNOCS Clone - Auth Module Types
 * Authentication and authorization types
 */

import type { UUID, Locale, UserRole } from '@bynocs/contracts';

// ============================================================
// JWT Payloads
// ============================================================

export interface JwtPayload {
    sub: UUID;       // User ID
    org: UUID;       // Organization ID
    role: UserRole;  // User role
    iat: number;     // Issued at
    exp: number;     // Expiration
}

export interface RefreshTokenPayload {
    sub: UUID;       // User ID
    jti: UUID;       // Token ID (for revocation)
    iat: number;
    exp: number;
}

export interface ActivitySessionTokenPayload {
    sub: UUID;       // User ID
    org: UUID;       // Organization ID
    pat: UUID;       // Patient ID
    run?: UUID;      // Diagnostic Run ID
    ses?: UUID;      // Therapy session reference
    act: string;     // Activity ID
    loc: Locale;     // Locale
    iat: number;
    exp: number;
}

// ============================================================
// Request Context
// ============================================================

export interface RequestUser {
    id: UUID;
    orgId: UUID;
    role: UserRole;
    email?: string;
    firstName?: string;
    lastName?: string;
}

export interface RequestWithUser extends Request {
    user: RequestUser;
}

// ============================================================
// CASL Types
// ============================================================

export type Action = 'manage' | 'create' | 'read' | 'update' | 'delete';

export type Subject =
    | 'User'
    | 'Patient'
    | 'ClinicalFindings'
    | 'DiagnosticRun'
    | 'DiagnosticTestResult'
    | 'TherapySession'
    | 'TherapyGameResult'
    | 'LicenseWallet'
    | 'LicenseTransaction'
    | 'CalibrationProfile'
    | 'Report'
    | 'Organization'
    | 'all';

export interface PolicyHandler {
    handle(ability: AppAbility): boolean;
}

export type PolicyCheck = (ability: AppAbility) => boolean;

// AppAbility is defined in casl-ability.factory.ts
export type AppAbility = import('@casl/ability').Ability<[Action, Subject]>;

// ============================================================
// Role Permissions
// ============================================================

export interface RolePermissions {
    role: UserRole;
    permissions: {
        subject: Subject;
        actions: Action[];
        conditions?: Record<string, unknown>;
        fields?: string[];
    }[];
}

export const ROLE_PERMISSIONS: RolePermissions[] = [
    {
        role: 'admin',
        permissions: [
            { subject: 'all', actions: ['manage'] },
        ],
    },
    {
        role: 'consultant',
        permissions: [
            { subject: 'Patient', actions: ['create', 'read', 'update'] },
            { subject: 'ClinicalFindings', actions: ['manage'] },
            { subject: 'DiagnosticRun', actions: ['manage'] },
            { subject: 'DiagnosticTestResult', actions: ['manage'] },
            { subject: 'TherapySession', actions: ['manage'] },
            { subject: 'TherapyGameResult', actions: ['manage'] },
            { subject: 'LicenseWallet', actions: ['read'] },
            { subject: 'CalibrationProfile', actions: ['manage'] },
            { subject: 'Report', actions: ['create', 'read'] },
        ],
    },
    {
        role: 'therapist',
        permissions: [
            { subject: 'Patient', actions: ['read'], conditions: { assignedTherapistId: '${user.id}' } },
            { subject: 'TherapySession', actions: ['manage'] },
            { subject: 'TherapyGameResult', actions: ['manage'] },
            { subject: 'CalibrationProfile', actions: ['create', 'read'] },
        ],
    },
    {
        role: 'patient',
        permissions: [
            { subject: 'Patient', actions: ['read'], conditions: { id: '${user.patientId}' } },
            { subject: 'Patient', actions: ['update'], conditions: { id: '${user.patientId}' }, fields: ['email', 'phone', 'address'] },
            { subject: 'ClinicalFindings', actions: ['read'] },
            { subject: 'DiagnosticRun', actions: ['read'] },
            { subject: 'TherapySession', actions: ['read'] },
            { subject: 'Report', actions: ['read'] },
        ],
    },
];
