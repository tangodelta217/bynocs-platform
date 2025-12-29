# Data Model - BYNOCS Clone

## Entity Relationship Diagram

```mermaid
erDiagram
    %% ============================================================
    %% Multi-tenancy & Auth
    %% ============================================================
    Organization ||--o{ User : has
    Organization ||--o{ Patient : has
    Organization ||--|| LicenseWallet : has
    
    User ||--o{ RefreshToken : has
    User }o--|| Organization : belongsTo
    
    %% ============================================================
    %% Patients & Clinical
    %% ============================================================
    Patient ||--o| ClinicalFindings : has
    Patient ||--o{ DiagnosticRun : has
    Patient ||--o{ TherapySession : has
    Patient ||--o{ CalibrationProfile : has
    
    %% ============================================================
    %% Diagnostics
    %% ============================================================
    DiagnosticRun ||--o{ DiagnosticTestResult : contains
    DiagnosticRun ||--o| QuestionnaireResponse : has
    DiagnosticRun }o--|| DiagnosticPackage : uses
    
    %% ============================================================
    %% Therapy
    %% ============================================================
    TherapySession ||--o{ TherapyGameResult : contains
    TherapySession }o--|| LicenseTransaction : consumedBy
    
    %% ============================================================
    %% Licensing
    %% ============================================================
    LicenseWallet ||--o{ LicenseTransaction : has
    LicenseTransaction }o--o| DiagnosticRun : forDiagnostic
    LicenseTransaction }o--o| TherapySession : forTherapy

    %% ============================================================
    %% Entity Definitions
    %% ============================================================
    
    Organization {
        uuid id PK
        string name
        string slug UK
        string defaultLocale
        string[] enabledLocales
        jsonb settings
        boolean isActive
        timestamp createdAt
        timestamp updatedAt
    }
    
    User {
        uuid id PK
        uuid orgId FK
        string email UK
        string passwordHash
        string firstName
        string lastName
        enum role "admin|consultant|therapist|patient"
        string preferredLocale
        boolean isActive
        timestamp lastLoginAt
        timestamp createdAt
        timestamp updatedAt
    }
    
    RefreshToken {
        uuid id PK
        uuid userId FK
        string tokenHash
        timestamp expiresAt
        boolean isRevoked
        timestamp createdAt
    }
    
    Patient {
        uuid id PK
        uuid orgId FK
        uuid primaryConsultantId FK
        string firstName
        string lastName
        date dateOfBirth
        enum gender "male|female|other"
        string email
        string phone
        jsonb address
        enum status "active|inactive"
        string preferredLocale
        timestamp createdAt
        timestamp updatedAt
    }
    
    ClinicalFindings {
        uuid id PK
        uuid patientId FK
        decimal ipd
        enum correctionType "glasses|contact|unaided"
        jsonb refractionDistance
        jsonb refractionNear
        jsonb visualAcuityDistance
        jsonb visualAcuityNear
        string diagnosisRight
        string diagnosisLeft
        uuid checkedById FK
        uuid verifiedById FK
        timestamp checkedAt
        timestamp verifiedAt
        timestamp createdAt
        timestamp updatedAt
    }
    
    DiagnosticPackage {
        string id PK "lite|comprehensive"
        string name
        integer licenseCost
        string[] activityIds
    }
    
    DiagnosticRun {
        uuid id PK
        uuid patientId FK
        uuid startedById FK
        string packageId FK
        enum status "pending|in_progress|completed|cancelled"
        string localeUsed
        timestamp startedAt
        timestamp completedAt
        timestamp createdAt
    }
    
    DiagnosticTestResult {
        uuid id PK
        uuid runId FK
        string activityId
        enum status "pending|completed|skipped"
        jsonb settings
        jsonb result
        integer durationSeconds
        timestamp completedAt
        timestamp createdAt
    }
    
    QuestionnaireResponse {
        uuid id PK
        uuid runId FK
        jsonb responses
        integer asthenopiaScore
        timestamp completedAt
        timestamp createdAt
    }
    
    TherapySession {
        uuid id PK
        uuid patientId FK
        uuid startedById FK
        string activityId
        enum status "pending|in_progress|completed|cancelled"
        string localeUsed
        timestamp startedAt
        timestamp completedAt
        timestamp createdAt
    }
    
    TherapyGameResult {
        uuid id PK
        uuid sessionId FK
        jsonb settings
        jsonb result
        integer score
        integer level
        decimal finalLogMAR
        integer durationSeconds
        timestamp completedAt
        timestamp createdAt
    }
    
    LicenseWallet {
        uuid id PK
        uuid orgId FK UK
        integer balance
        integer reserved
        timestamp updatedAt
        timestamp createdAt
    }
    
    LicenseTransaction {
        uuid id PK
        uuid walletId FK
        enum type "credit|debit|reserve|release|refund"
        integer amount
        string reason
        uuid correlationId
        uuid actorUserId FK
        timestamp createdAt
    }
    
    CalibrationProfile {
        uuid id PK
        uuid patientId FK
        uuid userId FK
        string name
        decimal pixelsPerCm
        string vaNotation
        jsonb colorCalibration
        boolean isDefault
        timestamp createdAt
        timestamp updatedAt
    }
```

## Entity Details

### Multi-tenancy

- **Organization**: Top-level tenant, owns users, patients, and licenses
- **User**: Authenticated users with roles (Admin, Consultant, Therapist, Patient)
- **RefreshToken**: JWT refresh tokens for session management

### Clinical

- **Patient**: Patient demographics and contact information
- **ClinicalFindings**: Clinical data (IPD, refraction, visual acuity, diagnosis)

### Diagnostics

- **DiagnosticPackage**: Lite (4 tests, 1 license) or Comprehensive (14 tests, 2 licenses)
- **DiagnosticRun**: A diagnostic session for a patient
- **DiagnosticTestResult**: Results for each individual test within a run
- **QuestionnaireResponse**: Asthenopia questionnaire responses

### Therapy

- **TherapySession**: A therapy game session for a patient
- **TherapyGameResult**: Results and metrics from a game session

### Licensing

- **LicenseWallet**: Per-organization license balance (atomic operations)
- **LicenseTransaction**: Audit trail of all license operations

### Calibration

- **CalibrationProfile**: Per-patient or per-user calibration settings

## JSON Field Schemas

### ClinicalFindings.refractionDistance / refractionNear
```typescript
{
  right: { sph: number, cyl: number, axis: number, add?: number },
  left: { sph: number, cyl: number, axis: number, add?: number }
}
```

### ClinicalFindings.visualAcuityDistance / visualAcuityNear
```typescript
{
  right: { notation: string, logMAR?: number },
  left: { notation: string, logMAR?: number }
}
```

### CalibrationProfile.colorCalibration
```typescript
{
  leftEye: { color: string, intensity: number },
  rightEye: { color: string, intensity: number }
}
```

### DiagnosticTestResult.result
```typescript
// Schema varies per activity - see packages/contracts/schemas/results/
```
