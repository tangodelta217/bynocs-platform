# 🧪 TEST STRATEGY - BYNOCS Clone Project

> Estrategia de testing para Portal Clínico + Activity Player + Juegos WebGL

---

## 1. Pirámide de Testing

```
                    ┌───────────┐
                    │   E2E     │  5%  - Critical paths
                    │  (UI/API) │
                ┌───┴───────────┴───┐
                │   Integration     │  15% - API contracts, DB
                │                   │
            ┌───┴───────────────────┴───┐
            │       Unit Tests          │  80% - Business logic
            │                           │
            └───────────────────────────┘
```

| Nivel | Proporción | Responsable | Herramientas |
|-------|------------|-------------|--------------|
| Unit | 80% | AG-FE, AG-BE, AG-GAME | Jest, Vitest |
| Integration | 15% | AG-BE, AG-QA | Supertest, TestContainers |
| E2E | 5% | AG-QA | Playwright |
| Visual Regression | As needed | AG-QA | Percy, Playwright |
| Performance | Por sprint | AG-QA | K6, Lighthouse |
| Golden Master | Clinical calcs | AG-QA | Custom scripts |

---

## 2. Matriz de Pruebas por Componente

### 2.1 Portal Clínico (Frontend - React/Angular)

| Área | Unit | Integration | E2E | Visual |
|------|------|-------------|-----|--------|
| Componentes UI | ✅ | - | - | ✅ |
| Hooks/State | ✅ | ✅ | - | - |
| Forms/Validation | ✅ | ✅ | ✅ | - |
| API Integration | - | ✅ | ✅ | - |
| Routing | - | ✅ | ✅ | - |
| Patient CRUD | ✅ | ✅ | ✅ | - |
| Clinical Findings | ✅ | ✅ | ✅ | - |
| Diagnostics flow | ✅ | ✅ | ✅ | ✅ |
| Therapy flow | ✅ | ✅ | ✅ | - |
| Reports | ✅ | ✅ | ✅ | ✅ |
| Calibration | ✅ | ✅ | ✅ | ✅ |

### 2.2 Backend (Node/NestJS/Express)

| Área | Unit | Integration | E2E | Contract |
|------|------|-------------|-----|----------|
| Auth/RBAC | ✅ | ✅ | ✅ | ✅ |
| Patient API | ✅ | ✅ | ✅ | ✅ |
| Clinical API | ✅ | ✅ | ✅ | ✅ |
| Diagnostics API | ✅ | ✅ | ✅ | ✅ |
| Therapy API | ✅ | ✅ | ✅ | ✅ |
| License Engine | ✅ | ✅ | ✅ | - |
| Reports Generator | ✅ | ✅ | ✅ | - |
| DB Migrations | - | ✅ | - | - |

### 2.3 Activity Player (WebGL/Canvas)

| Área | Unit | Integration | E2E | Golden Master |
|------|------|-------------|-----|---------------|
| Settings Screen | ✅ | ✅ | ✅ | - |
| Input Controller | ✅ | - | ✅ | - |
| Calibration Adapter | ✅ | ✅ | - | ✅ |
| Stimulus Renderer | ✅ | - | Manual | ✅ |
| Session Telemetry | ✅ | ✅ | - | - |
| Result Calculator | ✅ | - | - | ✅ |
| Each Diagnostic Test | ✅ | ✅ | ✅ | ✅ |
| Each Therapy Game | ✅ | ✅ | ✅ | - |

---

## 3. Estrategia de Datos de Prueba

### 3.1 Fixtures por Entorno

```
test/
├── fixtures/
│   ├── patients/
│   │   ├── valid-adult.json
│   │   ├── valid-child.json
│   │   ├── edge-cases.json
│   │   └── invalid.json
│   ├── clinical-findings/
│   │   ├── normal-vision.json
│   │   ├── myopia-mild.json
│   │   ├── amblyopia.json
│   │   └── strabismus.json
│   ├── diagnostic-sessions/
│   │   ├── lite-complete.json
│   │   ├── comprehensive-complete.json
│   │   └── partial-results.json
│   ├── therapy-sessions/
│   │   └── [per-game].json
│   └── calibration/
│       ├── default-profile.json
│       └── custom-profile.json
├── golden/
│   ├── heterophoria-results/
│   ├── accommodation-results/
│   ├── vergence-results/
│   ├── stereopsis-results/
│   └── eye-movements-results/
└── mocks/
    ├── api-responses/
    └── webgl-contexts/
```

### 3.2 Generación de Datos

```typescript
// factories/patient.factory.ts
import { faker } from '@faker-js/faker';

export const createPatient = (overrides = {}) => ({
  id: faker.string.uuid(),
  firstName: faker.person.firstName(),
  lastName: faker.person.lastName(),
  dateOfBirth: faker.date.birthdate({ min: 5, max: 80 }),
  gender: faker.helpers.arrayElement(['male', 'female', 'other']),
  status: 'active',
  ...overrides,
});

export const createClinicalFindings = (overrides = {}) => ({
  ipd: faker.number.float({ min: 50, max: 75, fractionDigits: 1 }),
  correctionType: faker.helpers.arrayElement(['glasses', 'contact', 'unaided']),
  refractionDistanceR: {
    sph: faker.number.float({ min: -10, max: 10, fractionDigits: 2 }),
    cyl: faker.number.float({ min: -4, max: 0, fractionDigits: 2 }),
    axis: faker.number.int({ min: 0, max: 180 }),
    add: faker.number.float({ min: 0, max: 3, fractionDigits: 2 }),
  },
  // ... similar for left eye
  ...overrides,
});
```

### 3.3 Seed Scripts

```bash
# Development seeding
npm run db:seed:dev      # 10 patients, basic data

# QA seeding
npm run db:seed:qa       # 100 patients, comprehensive data

# Performance testing
npm run db:seed:perf     # 10,000 patients, stress test
```

---

## 4. Comandos Estándar de Testing

```bash
# ============================================
# UNIT TESTS
# ============================================
npm run test              # Run all unit tests
npm run test:watch        # Watch mode
npm run test:coverage     # With coverage report
npm run test:affected     # Only affected by changes

# ============================================
# INTEGRATION TESTS
# ============================================
npm run test:integration              # All integration
npm run test:integration:api          # API only
npm run test:integration:db           # Database only

# ============================================
# E2E TESTS
# ============================================
npm run test:e2e                      # All E2E
npm run test:e2e:smoke                # Smoke suite only
npm run test:e2e:portal               # Portal clínico
npm run test:e2e:player               # Activity Player
npm run test:e2e:debug                # With headed browser

# ============================================
# SPECIALIZED
# ============================================
npm run test:visual                   # Visual regression
npm run test:golden-master            # Clinical calculations
npm run test:contracts                # API contracts
npm run test:a11y                     # Accessibility
npm run test:perf                     # Performance

# ============================================
# CI PIPELINE
# ============================================
npm run test:ci           # Full CI suite (lint + type + tests)
npm run test:coverage:ci  # Coverage for CI reporting
```

---

## 5. E2E Test Suites

### 5.1 Smoke Suite (~15 min)

```typescript
// tests/e2e/smoke.spec.ts
describe('Smoke Suite', () => {
  test('Portal: Login and view patients', async ({ page }) => {
    // Login → Dashboard → Patient list visible
  });

  test('Portal: Create patient', async ({ page }) => {
    // Create → Verify in list
  });

  test('Portal: Start Lite diagnostic', async ({ page }) => {
    // Select patient → Diagnostics → Start Lite
  });

  test('Portal: View report', async ({ page }) => {
    // Patient → Reports → View
  });

  test('Activity Player: Settings load', async ({ page }) => {
    // Launch activity → Settings screen renders
  });

  test('Activity Player: Help page', async ({ page }) => {
    // Click Help → Accordion works
  });
});
```

### 5.2 Critical Paths Suite

```typescript
// tests/e2e/critical-paths/
describe('Diagnostic Flow E2E', () => {
  test('Complete BYNOCS Lite package', async ({ page }) => {
    // Login → Patient → Diagnostics → 
    // Heterophoria → Accommodation → Vergence (D) → Vergence (C) →
    // Report shows results
  });

  test('Complete BYNOCS Comprehensive package', async ({ page }) => {
    // Full comprehensive flow with all tests
  });
});

describe('Therapy Flow E2E', () => {
  test('Assign and play SuperBall session', async ({ page }) => {
    // Patient → Therapy → Assign SuperBall → 
    // Play → Complete → Session in reports
  });
});

describe('License Management E2E', () => {
  test('License deduction on diagnostic start', async ({ page }) => {
    // Check balance → Start diagnostic → Balance reduced
  });

  test('License assignment and revocation', async ({ page }) => {
    // Assign → Verify → Revoke → Verify
  });
});
```

---

## 6. Golden Master Testing

### 6.1 Concepto

El "Golden Master" es un conjunto de inputs/outputs conocidos y validados clínicamente. Se usa para detectar regresiones en cálculos críticos.

```
Input (session data) → Algorithm → Output (metrics)
                                        ↓
                              Compare with Golden Master
                                        ↓
                              PASS if match, FAIL if diff
```

### 6.2 Estructura

```
golden/
├── heterophoria/
│   ├── case-001/
│   │   ├── input.json      # Session/raw data
│   │   └── expected.json   # Expected metrics
│   ├── case-002/
│   └── ...
├── accommodation/
├── vergence/
├── stereopsis/
└── eye-movements/
```

### 6.3 Implementación

```typescript
// tests/golden-master/runner.ts
import { calculateHeterophoria } from '@/diagnostic-tests/heterophoria';
import goldenCases from '@/tests/golden/heterophoria';

describe('Heterophoria Golden Master', () => {
  goldenCases.forEach(({ name, input, expected }) => {
    test(`Case: ${name}`, () => {
      const result = calculateHeterophoria(input);
      
      expect(result.horizontalDegrees).toBeCloseTo(expected.horizontalDegrees, 1);
      expect(result.verticalDegrees).toBeCloseTo(expected.verticalDegrees, 1);
      expect(result.cycloDegrees).toBeCloseTo(expected.cycloDegrees, 1);
      expect(result.horizontalDiopters).toBeCloseTo(expected.horizontalDiopters, 2);
      // ... all metrics
    });
  });
});
```

### 6.4 Actualización de Golden Masters

> [!CAUTION]
> Cambiar un golden master es una decisión crítica que requiere:

1. Justificación documentada del cambio
2. Validación clínica del nuevo valor esperado
3. Aprobación de AG-QA + AG-ORCH
4. PR separada solo para el cambio de golden master

---

## 7. Visual Regression Testing

### 7.1 Componentes Cubiertos

| Componente | Cobertura | Herramienta |
|------------|-----------|-------------|
| Patient List | ✅ | Playwright |
| Patient Form | ✅ | Playwright |
| Clinical Findings Form | ✅ | Playwright |
| Diagnostic Report | ✅ | Percy |
| Therapy Report | ✅ | Percy |
| Calibration Screen | ✅ | Playwright |
| Activity Settings | ✅ | Playwright |
| Activity Help | ✅ | Playwright |

### 7.2 Configuración Playwright Screenshots

```typescript
// playwright.config.ts
export default defineConfig({
  use: {
    screenshot: 'only-on-failure',
  },
  expect: {
    toMatchSnapshot: {
      threshold: 0.1,  // 10% pixel diff tolerance
    },
  },
});

// test example
test('Diagnostic Report visual', async ({ page }) => {
  await page.goto('/patient/123/reports');
  await expect(page.locator('.report-container')).toHaveScreenshot('diagnostic-report.png');
});
```

---

## 8. Contract Testing (API)

### 8.1 Consumer-Driven Contracts

```typescript
// contracts/patient.contract.ts
export const PatientContract = {
  createPatient: {
    method: 'POST',
    path: '/api/patients',
    request: {
      body: z.object({
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        dateOfBirth: z.string().datetime(),
        gender: z.enum(['male', 'female', 'other']),
      }),
    },
    response: {
      201: z.object({
        id: z.string().uuid(),
        firstName: z.string(),
        lastName: z.string(),
        // ...
      }),
      400: z.object({
        error: z.string(),
        details: z.array(z.string()),
      }),
    },
  },
  // ... other endpoints
};
```

### 8.2 Contract Test Execution

```typescript
// tests/contracts/patient.contract.spec.ts
describe('Patient API Contract', () => {
  test('POST /api/patients returns 201 with valid data', async () => {
    const response = await api.post('/api/patients', validPatientData);
    
    expect(response.status).toBe(201);
    expect(() => PatientContract.createPatient.response[201].parse(response.data))
      .not.toThrow();
  });

  test('POST /api/patients returns 400 with invalid data', async () => {
    const response = await api.post('/api/patients', invalidPatientData);
    
    expect(response.status).toBe(400);
    expect(() => PatientContract.createPatient.response[400].parse(response.data))
      .not.toThrow();
  });
});
```

---

## 9. CI Pipeline Integration

```yaml
# .github/workflows/test.yml
name: Test Suite

on:
  pull_request:
    branches: [main, develop]
  push:
    branches: [main]

jobs:
  unit-tests:
    name: Unit Tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run test:coverage
      - uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info

  integration-tests:
    name: Integration Tests
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run test:integration

  e2e-smoke:
    name: E2E Smoke Tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm run test:e2e:smoke
      - uses: actions/upload-artifact@v3
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/

  golden-master:
    name: Golden Master Tests
    runs-on: ubuntu-latest
    if: contains(github.event.pull_request.labels.*.name, 'clinical-calc')
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run test:golden-master

  visual-regression:
    name: Visual Regression
    runs-on: ubuntu-latest
    if: contains(github.event.pull_request.labels.*.name, 'ui-change')
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run test:visual
```

---

## 10. Métricas y Dashboards

### 10.1 KPIs de Testing

| Métrica | Target | Actual | Trend |
|---------|--------|--------|-------|
| Unit Test Coverage | ≥80% | TBD | - |
| Integration Coverage | ≥70% | TBD | - |
| E2E Pass Rate | 100% | TBD | - |
| Golden Master Pass | 100% | TBD | - |
| Test Execution Time | <20min | TBD | - |
| Flaky Test Rate | <1% | TBD | - |

### 10.2 Reporting

- **CI Dashboard**: GitHub Actions summary
- **Coverage**: Codecov.io integration
- **Visual**: Percy.io dashboard
- **Alerts**: Slack notifications on failures

---

## 11. Mantenimiento y Calidad de Tests

### 11.1 Reglas de Calidad

```markdown
- [ ] Tests son independientes (no dependen de orden)
- [ ] Tests usan factories/builders para datos
- [ ] Tests limpian después de sí mismos
- [ ] Tests tienen nombres descriptivos
- [ ] Tests no tienen sleeps/waits hard-coded
- [ ] Tests fallan por la razón correcta
- [ ] Tests son determinísticos (no flaky)
```

### 11.2 Flaky Test Policy

1. Test flaky detectado → se marca con skip + ticket
2. 48h para fix o delete
3. No se permite merge si flaky test no está resuelto
4. Review semanal de tests skipped

---

> [!NOTE]
> Esta estrategia es un documento vivo. Revisión trimestral por AG-QA + AG-ORCH.

**Última actualización**: 2025-12-28
**Versión**: 1.0.0
**Aprobado por**: AG-QA (pendiente)
