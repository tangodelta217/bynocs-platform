# BYNOCS Clone - Release Gate Definition

## Overview

This document defines the release gate criteria that must be satisfied before deploying any BYNOCS Clone version to production. All checks are automated and enforced through CI/CD pipelines.

## Gate Criteria Summary

| Category | Criterion | Threshold | Blocking |
|----------|-----------|-----------|----------|
| **Parity** | Parity Matrix Coverage | 100% | ✅ |
| **Schema** | OpenAPI Schema Validation | 100% | ✅ |
| **E2E Tests** | Smoke Tests Pass | 100% | ✅ |
| **Golden Master** | Result Deviation | ≤1% | ✅ |
| **Visual Regression** | Pixel Diff | ≤0.1% | ✅ |
| **Security** | Critical/High Vulns | 0 | ✅ |
| **Coverage** | Unit Test Coverage | ≥80% | ⚠️ |
| **Performance** | API p95 Latency | ≤500ms | ⚠️ |
| **Accessibility** | WCAG 2.1 AA | Pass | ⚠️ |

Legend: ✅ = Hard blocker, ⚠️ = Warning (manual override possible)

## Detailed Criteria

### 1. Parity Matrix (100%)

Every item in the Feature Parity Matrix must be marked as:
- ✅ Implemented
- 🔄 In Progress (only for non-blocking features)
- ➖ Intentionally Omitted (with documented reason)

**Validation:**
```bash
pnpm run validate:parity
```

### 2. Schema Validation (100%)

All API endpoints must:
- Match OpenAPI specification
- Have valid request/response types
- Include proper error responses

**Validation:**
```bash
pnpm run validate:schema
```

### 3. E2E Smoke Tests (100%)

Critical user journeys must pass:
- Login/logout flow
- Patient CRUD operations
- Diagnostic run (start→complete)
- Therapy session (start→complete)
- Report generation
- Calibration save/load

**Validation:**
```bash
pnpm run test:e2e:smoke
```

### 4. Golden Master (≤1% deviation)

Activity results must match baseline within tolerance:
- Result JSON: exact match for critical fields
- Numeric values: ±1% tolerance
- Timing values: ±10% tolerance (hardware-dependent)

**Validation:**
```bash
pnpm run test:golden-master
```

### 5. Visual Regression (≤0.1% pixel diff)

UI screenshots must match baseline:
- Portal pages
- Activity Player screens
- Report PDFs

**Validation:**
```bash
pnpm run test:visual
```

### 6. Security Scan (0 critical/high)

No critical or high severity vulnerabilities in:
- Dependencies (npm audit, Snyk)
- Code (Semgrep, CodeQL)
- Docker images (Trivy)

**Validation:**
```bash
pnpm run security:scan
```

### 7. Unit Test Coverage (≥80%)

Code coverage requirements:
- Overall: ≥80%
- Critical modules (auth, licenses): ≥90%
- New code: ≥80%

**Validation:**
```bash
pnpm run test:coverage
```

### 8. Performance (API p95 ≤500ms)

API latency requirements:
- p50: ≤100ms
- p95: ≤500ms
- p99: ≤1000ms

**Validation:**
```bash
pnpm run test:performance
```

## Release Process

### Pre-Release Checklist

```markdown
## Release v{X.Y.Z} Checklist

### Automated Gates
- [ ] CI pipeline green
- [ ] All release gate criteria passed
- [ ] No merge conflicts with main

### Manual Review
- [ ] CHANGELOG.md updated
- [ ] Migration scripts reviewed
- [ ] Rollback plan documented
- [ ] Stakeholder approval obtained

### Deployment
- [ ] Staging deployment successful
- [ ] Staging smoke tests passed
- [ ] Production deployment scheduled
- [ ] Monitoring alerts configured
```

### Rollback Plan

1. **Trigger**: Any P0 bug in production within 24h of deployment
2. **Process**:
   - Revert to previous release tag
   - Execute rollback migration (if applicable)
   - Deploy previous version
   - Notify stakeholders
3. **Timeline**: Maximum 30 minutes from decision to rollback complete

## Module-Specific Checklists

### API Module

- [ ] All endpoints documented in OpenAPI
- [ ] Authentication/authorization tests passing
- [ ] Rate limiting configured
- [ ] Error responses standardized
- [ ] Audit logging enabled

### Portal Module

- [ ] All routes accessible
- [ ] i18n strings complete
- [ ] Form validations working
- [ ] Responsive design verified
- [ ] Browser compatibility (Chrome, Firefox, Edge)

### Activity Player Module

- [ ] Unity builds loading correctly
- [ ] Settings screen functional
- [ ] Results submission working
- [ ] Calibration data applied
- [ ] Error handling graceful

### Games Module

- [ ] All activities loading
- [ ] Input handling correct
- [ ] Results calculation accurate
- [ ] Session tracking working
- [ ] Performance acceptable (60fps)

## Metric Thresholds

### Business Metrics

| Metric | Warning | Critical |
|--------|---------|----------|
| Diagnostic completion rate | <95% | <90% |
| Therapy session completion | <90% | <85% |
| License consumption accuracy | <99% | <98% |
| Report generation success | <99% | <95% |

### Technical Metrics

| Metric | Warning | Critical |
|--------|---------|----------|
| API error rate (5xx) | >1% | >5% |
| API latency p95 | >500ms | >1000ms |
| Memory usage | >70% | >85% |
| Disk usage | >70% | >90% |

## Enforcement

Release gates are enforced through:

1. **GitHub Actions**: Required status checks on `main` branch
2. **Branch Protection**: No direct pushes to `main`
3. **Required Reviews**: Minimum 1 approval for PRs
4. **Conventional Commits**: Enforced commit message format
