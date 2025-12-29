# BYNOCS Clone - Audit Log Specification

## Overview

This document defines the audit logging strategy for BYNOCS Clone, ensuring comprehensive tracking of security-relevant events, user actions, and system changes for compliance and forensic purposes.

## Event Schema

All audit events follow this base schema:

```typescript
interface AuditEvent {
  id: string;              // UUID v4
  timestamp: string;       // ISO 8601
  eventType: string;       // Event category
  action: string;          // Specific action
  actor: {
    userId: string | null;
    userEmail: string | null;
    orgId: string | null;
    ipAddress: string;
    userAgent: string;
  };
  resource: {
    type: string;          // 'patient', 'diagnostic', 'therapy', etc.
    id: string | null;
  };
  outcome: 'success' | 'failure';
  reason?: string;         // Failure reason
  metadata?: Record<string, unknown>;
}
```

## Event Categories

### 1. Authentication Events

| Event Type | Action | Trigger |
|------------|--------|---------|
| `auth` | `login.success` | Successful login |
| `auth` | `login.failure` | Failed login attempt |
| `auth` | `logout` | User logout |
| `auth` | `token.refresh` | Token refreshed |
| `auth` | `password.change` | Password changed |
| `auth` | `password.reset.request` | Password reset requested |
| `auth` | `mfa.enable` | MFA enabled |
| `auth` | `mfa.disable` | MFA disabled |

### 2. Patient Access Events

| Event Type | Action | Trigger |
|------------|--------|---------|
| `patient` | `view` | Patient record viewed |
| `patient` | `create` | Patient created |
| `patient` | `update` | Patient updated |
| `patient` | `delete` | Patient deleted |
| `patient` | `search` | Patient search performed |
| `patient` | `export` | Patient data exported |

### 3. Diagnostic Events

| Event Type | Action | Trigger |
|------------|--------|---------|
| `diagnostic` | `run.start` | Diagnostic run started |
| `diagnostic` | `run.complete` | Diagnostic run completed |
| `diagnostic` | `run.cancel` | Diagnostic run cancelled |
| `diagnostic` | `result.submit` | Test result submitted |
| `diagnostic` | `report.view` | Diagnostic report viewed |
| `diagnostic` | `report.export` | Report exported as PDF |

### 4. Therapy Events

| Event Type | Action | Trigger |
|------------|--------|---------|
| `therapy` | `session.start` | Therapy session started |
| `therapy` | `session.pause` | Session paused |
| `therapy` | `session.resume` | Session resumed |
| `therapy` | `session.complete` | Session completed |
| `therapy` | `session.cancel` | Session cancelled |

### 5. Calibration Events

| Event Type | Action | Trigger |
|------------|--------|---------|
| `calibration` | `profile.create` | Calibration profile created |
| `calibration` | `profile.update` | Profile updated |
| `calibration` | `profile.delete` | Profile deleted |
| `calibration` | `profile.load` | Profile loaded for activity |

### 6. License Events

| Event Type | Action | Trigger |
|------------|--------|---------|
| `license` | `reserve` | Licenses reserved |
| `license` | `consume` | Licenses consumed |
| `license` | `release` | Reserved licenses released |
| `license` | `refund` | Licenses refunded |
| `license` | `add` | Licenses added (admin) |

### 7. Admin Events

| Event Type | Action | Trigger |
|------------|--------|---------|
| `admin` | `user.create` | User account created |
| `admin` | `user.update` | User account updated |
| `admin` | `user.deactivate` | User deactivated |
| `admin` | `role.change` | User role changed |
| `admin` | `org.settings.update` | Org settings updated |

## Retention Policy

| Environment | Retention Period |
|-------------|-----------------|
| Production | 7 years (compliance) |
| Staging | 90 days |
| Development | 30 days |

## Implementation Components

1. **AuditEvent Entity** - TypeORM entity for persistence
2. **AuditService** - Service for creating audit events
3. **AuditInterceptor** - Auto-logs controller actions
4. **AuditDecorator** - `@Audited()` decorator for custom events

## Query Interface

```typescript
interface AuditQueryParams {
  eventType?: string;
  action?: string;
  actorUserId?: string;
  resourceType?: string;
  resourceId?: string;
  startDate?: Date;
  endDate?: Date;
  outcome?: 'success' | 'failure';
  limit?: number;
  offset?: number;
}
```

## Security Considerations

1. **Immutability**: Audit records are INSERT-only, no UPDATE/DELETE
2. **Integrity**: Consider cryptographic chaining for tamper detection
3. **Access Control**: Only super-admins can query audit logs
4. **Data Protection**: Sensitive data in metadata must be masked
