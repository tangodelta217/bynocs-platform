# Security Model - BYNOCS Clone

## Overview

This document defines the security architecture for the BYNOCS Clone platform, covering authentication, authorization, data protection, and threat mitigation.

---

## 1. Authentication

### 1.1 JWT-based Authentication

| Token Type | Lifetime | Storage | Purpose |
|------------|----------|---------|---------|
| Access Token | 15 min | Memory/Header | API authorization |
| Refresh Token | 7 days | HttpOnly cookie + Redis | Token renewal |
| Activity Session Token | 30 min | URL param | Activity Player auth |

### 1.2 Token Structure

```typescript
// Access Token Payload
interface AccessTokenPayload {
  sub: UUID;       // User ID
  org: UUID;       // Organization ID
  role: UserRole;  // admin | consultant | therapist | patient
  iat: number;     // Issued at
  exp: number;     // Expiration
}

// Activity Session Token Payload
interface ActivitySessionTokenPayload {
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
```

### 1.3 Authentication Flow

```
1. Login (POST /auth/login)
   ├── Validate credentials
   ├── Generate access token (15 min)
   ├── Generate refresh token (7 days)
   ├── Store refresh token hash in Redis
   └── Return tokens + user

2. API Request
   ├── Extract Bearer token from Authorization header
   ├── Verify JWT signature and expiration
   ├── Load user context into request
   └── Continue to route handler

3. Token Refresh (POST /auth/refresh)
   ├── Validate refresh token
   ├── Check Redis for token validity
   ├── Issue new access token
   └── Optionally rotate refresh token

4. Logout (POST /auth/logout)
   ├── Revoke refresh token in Redis
   └── Clear cookies
```

---

## 2. Authorization (RBAC)

### 2.1 Role Definitions

| Role | Description | Scope |
|------|-------------|-------|
| `admin` | Organization administrator | Full org access |
| `consultant` | Eye care professional | Patient management, diagnostics, therapy |
| `therapist` | Therapy specialist | Therapy sessions only |
| `patient` | End patient | Own data only (limited) |

### 2.2 Permission Matrix

| Resource | Action | admin | consultant | therapist | patient |
|----------|--------|-------|------------|-----------|---------|
| **Users** |
| Users | list | ✅ | ❌ | ❌ | ❌ |
| Users | create | ✅ | ❌ | ❌ | ❌ |
| Users | update | ✅ | own | own | own |
| **Patients** |
| Patients | list | ✅ | ✅ | assigned | ❌ |
| Patients | create | ✅ | ✅ | ❌ | ❌ |
| Patients | read | ✅ | ✅ | assigned | own |
| Patients | update | ✅ | ✅ | ❌ | own* |
| Patients | delete | ✅ | ❌ | ❌ | ❌ |
| **Clinical Findings** |
| Clinical | read | ✅ | ✅ | assigned | own |
| Clinical | write | ✅ | ✅ | ❌ | ❌ |
| Clinical | verify | ✅ | ✅ | ❌ | ❌ |
| **Diagnostics** |
| DiagnosticRun | create | ✅ | ✅ | ❌ | ❌ |
| DiagnosticRun | read | ✅ | ✅ | assigned | own |
| TestResult | submit | ✅ | ✅ | ❌ | own** |
| **Therapy** |
| TherapySession | create | ✅ | ✅ | ✅ | ❌ |
| TherapySession | read | ✅ | ✅ | ✅ | own |
| GameResult | submit | ✅ | ✅ | ✅ | own** |
| **Licenses** |
| Wallet | read | ✅ | ✅ | ❌ | ❌ |
| Transactions | list | ✅ | ❌ | ❌ | ❌ |
| Licenses | add | ✅ | ❌ | ❌ | ❌ |
| **Calibration** |
| Profile | create | ✅ | ✅ | ✅ | ❌ |
| Profile | read | ✅ | ✅ | ✅ | own |
| **Reports** |
| Report | read | ✅ | ✅ | assigned | own |
| Report | export | ✅ | ✅ | ❌ | ❌ |
| **Config** |
| Tenant | read | ✅ | ✅ | ✅ | ✅ |
| Tenant | update | ✅ | ❌ | ❌ | ❌ |

*Notes:*
- `own`: Only their own data
- `assigned`: Only patients assigned to them
- `own*`: Limited fields only (contact info)
- `own**`: Via Activity Player with session token

### 2.3 Multi-tenancy Isolation

All queries MUST be scoped to the user's organization:

```typescript
// Every repository method must include orgId filter
async findPatients(orgId: UUID, filters: PatientFilters) {
  return this.patientRepo.find({
    where: {
      orgId, // ALWAYS filter by org
      ...filters,
    },
  });
}
```

**Critical Rules:**
1. User can NEVER access data from another organization
2. Organization ID comes from JWT, not from request params
3. Cross-org requests return 404 (not 403) to avoid enumeration

---

## 3. Guards Implementation

### 3.1 Guard Hierarchy

```
Request
  │
  ├── JwtAuthGuard (Authentication)
  │     └── Validates JWT, extracts user
  │
  ├── RolesGuard (Role-based)
  │     └── Checks @Roles() decorator
  │
  ├── PoliciesGuard (Resource-based)
  │     └── Checks @CheckPolicies() with CASL
  │
  └── FeatureFlagGuard (Feature access)
        └── Checks @RequireFeature() decorator
```

### 3.2 Decorator Usage

```typescript
// Role-based access
@Roles('admin', 'consultant')
@Get('patients')
listPatients() { }

// Policy-based access (CASL)
@CheckPolicies((ability) => ability.can('read', 'Patient'))
@Get('patients/:id')
getPatient() { }

// Feature flag
@RequireFeature('diagnosticsAniseikonia')
@Post('diagnostics/aniseikonia')
runAniseikonia() { }

// Combined
@Roles('admin')
@RequireFeature('reportsPdfExport')
@Post('reports/export')
exportReport() { }
```

### 3.3 CASL Ability Factory

```typescript
type AppAbility = Ability<[Action, Subject]>;
type Action = 'manage' | 'create' | 'read' | 'update' | 'delete';
type Subject = 'User' | 'Patient' | 'ClinicalFindings' | 'DiagnosticRun' | 
               'TherapySession' | 'License' | 'CalibrationProfile' | 'Report' | 'all';

function defineAbilityFor(user: User): AppAbility {
  const { can, cannot, build } = new AbilityBuilder<AppAbility>(Ability);
  
  switch (user.role) {
    case 'admin':
      can('manage', 'all');
      break;
      
    case 'consultant':
      can('read', 'Patient', { orgId: user.orgId });
      can('create', 'Patient', { orgId: user.orgId });
      can('update', 'Patient', { orgId: user.orgId });
      can('manage', 'ClinicalFindings', { orgId: user.orgId });
      can('manage', 'DiagnosticRun', { orgId: user.orgId });
      can('manage', 'TherapySession', { orgId: user.orgId });
      can('read', 'License', { orgId: user.orgId });
      can('read', 'Report', { orgId: user.orgId });
      can('create', 'Report', { orgId: user.orgId });
      break;
      
    case 'therapist':
      can('read', 'Patient', { orgId: user.orgId, assignedTherapistId: user.id });
      can('manage', 'TherapySession', { orgId: user.orgId });
      can('read', 'CalibrationProfile', { orgId: user.orgId });
      can('create', 'CalibrationProfile', { orgId: user.orgId });
      break;
      
    case 'patient':
      can('read', 'Patient', { id: user.patientId });
      can('update', 'Patient', { id: user.patientId }, ['email', 'phone', 'address']);
      can('read', 'ClinicalFindings', { patientId: user.patientId });
      can('read', 'DiagnosticRun', { patientId: user.patientId });
      can('read', 'TherapySession', { patientId: user.patientId });
      can('read', 'Report', { patientId: user.patientId });
      break;
  }
  
  return build();
}
```

---

## 4. Rate Limiting

### 4.1 Limits by Endpoint Type

| Endpoint Type | Limit | Window | Scope |
|---------------|-------|--------|-------|
| `/auth/login` | 5 | 15 min | IP |
| `/auth/refresh` | 10 | 1 min | User |
| API (authenticated) | 100 | 1 min | User |
| API (admin) | 200 | 1 min | User |
| Report export | 10 | 1 hour | User |

### 4.2 Implementation

```typescript
@UseGuards(ThrottlerGuard)
@Throttle(5, 900) // 5 requests per 15 minutes
@Post('login')
async login() { }
```

---

## 5. Input Validation & Sanitization

### 5.1 Validation Rules

```typescript
// Using class-validator
class CreatePatientDto {
  @IsString()
  @Length(1, 100)
  firstName: string;
  
  @IsString()
  @Length(1, 100)
  lastName: string;
  
  @IsDateString()
  dateOfBirth: string;
  
  @IsEmail()
  @IsOptional()
  email?: string;
  
  @Matches(/^\+?[1-9]\d{1,14}$/) // E.164 format
  @IsOptional()
  phone?: string;
}
```

### 5.2 SQL Injection Prevention

- Use TypeORM/Prisma parameterized queries
- NEVER use string concatenation for queries
- Validate UUIDs before using in queries

### 5.3 XSS Prevention

- Sanitize HTML in text fields
- Content-Security-Policy headers
- HttpOnly cookies for sensitive tokens

---

## 6. Secrets Management

### 6.1 Required Secrets

| Secret | Purpose | Rotation |
|--------|---------|----------|
| `JWT_SECRET` | Access token signing | Quarterly |
| `JWT_REFRESH_SECRET` | Refresh token signing | Quarterly |
| `DATABASE_URL` | PostgreSQL connection | As needed |
| `REDIS_URL` | Redis connection | As needed |
| `S3_ACCESS_KEY` | MinIO/S3 access | As needed |
| `S3_SECRET_KEY` | MinIO/S3 secret | As needed |

### 6.2 Secret Storage

- **Development**: `.env` file (gitignored)
- **CI/CD**: GitHub Secrets
- **Production**: Kubernetes Secrets or Vault

---

## 7. Audit Logging

### 7.1 Audited Events

| Event | Fields Logged |
|-------|---------------|
| `auth.login` | userId, ip, userAgent, success |
| `auth.logout` | userId |
| `auth.password_change` | userId |
| `patient.create` | actorId, patientId |
| `patient.update` | actorId, patientId, changedFields |
| `patient.access` | actorId, patientId |
| `clinical.update` | actorId, patientId, changedFields |
| `clinical.verify` | actorId, patientId |
| `diagnostic.start` | actorId, patientId, runId, packageId |
| `diagnostic.complete` | actorId, runId |
| `therapy.start` | actorId, patientId, sessionId, activityId |
| `therapy.complete` | actorId, sessionId |
| `license.add` | actorId, amount |
| `license.consume` | actorId, amount, correlationId |
| `calibration.save` | actorId, profileId |
| `report.export` | actorId, patientId, format |

### 7.2 Audit Log Schema

```typescript
interface AuditLogEntry {
  id: UUID;
  timestamp: ISODateString;
  event: string;
  actorId: UUID;
  actorRole: UserRole;
  orgId: UUID;
  resourceType: string;
  resourceId?: UUID;
  action: string;
  metadata?: Record<string, unknown>;
  ip?: string;
  userAgent?: string;
}
```

---

## 8. HTTPS & Transport Security

### 8.1 Required Headers

```typescript
// Helmet configuration
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"], // For Unity WebGL
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "blob:"],
      connectSrc: ["'self'", process.env.API_URL],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
}));
```

### 8.2 CORS Configuration

```typescript
app.enableCors({
  origin: [
    process.env.PORTAL_URL,
    process.env.PLAYER_URL,
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept-Language'],
});
```

---

## 9. Threat Model (STRIDE)

| Threat | Category | Mitigation |
|--------|----------|------------|
| Token theft | Spoofing | Short-lived tokens, HttpOnly cookies |
| Session hijacking | Spoofing | Token rotation, IP binding (optional) |
| Cross-tenant access | Tampering | OrgId from JWT, not request |
| SQL injection | Tampering | Parameterized queries |
| XSS | Tampering | CSP headers, input sanitization |
| Credential stuffing | Repudiation | Rate limiting, lockout |
| Data breach | Info Disclosure | Encryption at rest/transit |
| License bypass | Elevation | Atomic transactions, server validation |
| DDoS | Denial of Service | Rate limiting, CDN |
| Admin escalation | Elevation | Role validation, least privilege |

---

## 10. Security Checklist

### Pre-deployment

- [ ] All secrets rotated from development values
- [ ] HTTPS enforced on all endpoints
- [ ] Rate limiting enabled
- [ ] Audit logging active
- [ ] CORS restricted to known origins
- [ ] CSP headers configured
- [ ] Dependency security scan passed
- [ ] Penetration test completed (recommended)

### Ongoing

- [ ] Weekly dependency updates
- [ ] Quarterly secret rotation
- [ ] Monthly security review
- [ ] Incident response plan in place
