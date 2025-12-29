# 🚦 QUALITY GATES - BYNOCS Clone Project

> **Principio Central**: Nada se implementa sin especificación verificable, contrato definido, pruebas automáticas, gate de revisión y comparación con golden master.

---

## 1. Gates Obligatorios por Pull Request

Cada PR debe pasar **todos** los gates automáticos antes de ser elegible para review humano.

### 1.1 Gate 0: Pre-Commit (Local)

| Check | Herramienta | Criterio |
|-------|-------------|----------|
| Lint | ESLint / Prettier | 0 errores, 0 warnings |
| Type Check | TypeScript `tsc --noEmit` | 0 errores |
| Unit Tests (affected) | Jest/Vitest | 100% pass |
| Commit Message | Commitlint | Formato convencional |

```bash
# Hook pre-commit sugerido
npm run lint && npm run typecheck && npm run test:affected
```

### 1.2 Gate 1: CI Build & Static Analysis

| Check | Descripción | Umbral |
|-------|-------------|--------|
| ✅ Build Success | Compilación sin errores | Obligatorio |
| ✅ Lint Completo | Sin errores ni warnings | 0 issues |
| ✅ TypeScript | Strict mode activado | 0 errores |
| ✅ Bundle Size | Verificar delta de tamaño | < 5% incremento |
| ✅ Dependency Audit | `npm audit` / Snyk | 0 críticas, 0 altas |

### 1.3 Gate 2: Pruebas Automatizadas

| Nivel | Cobertura Mínima | Tiempo Máximo |
|-------|------------------|---------------|
| Unit Tests | 80% líneas, 70% branches | 5 min |
| Integration Tests | Endpoints críticos | 10 min |
| E2E Smoke | Happy path por módulo | 15 min |
| Contract Tests | APIs definidas | 5 min |

> [!IMPORTANT]
> Si cobertura cae más de 2% respecto a `main`, el PR es bloqueado automáticamente.

### 1.4 Gate 3: Seguridad

| Check | Herramienta | Política |
|-------|-------------|----------|
| SAST | SonarQube / Semgrep | 0 critical, 0 high |
| Secrets | Gitleaks | 0 secrets detectados |
| Dependencies | Dependabot / Snyk | Sin vulnerabilidades críticas |
| OWASP Check | ZAP (en E2E) | No nuevos hallazgos |

### 1.5 Gate 4: Regresión Visual (donde aplique)

| Componente | Herramienta | Tolerancia |
|------------|-------------|------------|
| Portal Clínico UI | Percy / Chromatic | < 0.1% diff |
| Activity Player overlays | Playwright screenshots | Pixel-perfect |
| Reports PDF | PDF diff tool | 0 diff estructural |

### 1.6 Gate 5: Golden Master Comparison

Para componentes críticos (diagnósticos, cálculos clínicos, reportes):

```yaml
golden_master_check:
  - input: test_fixtures/accommodation_session.json
    expected_output: golden/accommodation_result.json
    tolerance: 0%
  - input: test_fixtures/vergence_session.json
    expected_output: golden/vergence_result.json
    tolerance: 0%
```

> [!CAUTION]
> Cambios en salidas de golden master requieren aprobación explícita de AG-QA + AG-ORCH.

---

## 2. Políticas Anti-Bola-de-Nieve 🎿

### 2.1 PRs Pequeñas (< 400 líneas de código funcional)

| Criterio | Límite |
|----------|--------|
| Líneas de código nuevo | ≤ 400 |
| Archivos modificados | ≤ 10 |
| Scope | 1 feature o 1 fix |

> Si el cambio es mayor, debe dividirse en PRs incrementales con feature flags.

### 2.2 Feature Flags Obligatorios

```typescript
// Ejemplo de feature flag
const FEATURES = {
  DIAGNOSTICS_COMPREHENSIVE: process.env.FF_DIAGNOSTICS_COMPREHENSIVE === 'true',
  THERAPY_SUPERSQUAD: process.env.FF_THERAPY_SUPERSQUAD === 'true',
  REPORTS_EXPORT_PDF: process.env.FF_REPORTS_EXPORT_PDF === 'true',
};

// Uso
if (FEATURES.DIAGNOSTICS_COMPREHENSIVE) {
  // Nueva funcionalidad
}
```

### 2.3 Contratos Antes de Código

```mermaid
flowchart LR
    A[Spec/Requirement] --> B[API Contract]
    B --> C[Mock/Stub Tests]
    C --> D[Implementation]
    D --> E[Integration Test]
    E --> F[E2E Validation]
```

**Regla**: No se escribe código de implementación hasta que:
1. ✅ Existe spec aprobada en `docs/specs/`
2. ✅ Existe contrato (OpenAPI/TypeScript interfaces) en `contracts/`
3. ✅ Existen tests que fallan esperando la implementación

### 2.4 Criterios de Rollback

| Señal | Acción |
|-------|--------|
| Error rate > 1% en producción | Rollback automático |
| Latencia P95 > 2x baseline | Rollback automático |
| 3+ reportes de usuario en 1h | Rollback manual + investigación |
| Fallo de golden master en staging | Bloqueo de deploy |

---

## 3. Matriz de Aprobación por Tipo de Cambio

| Tipo de Cambio | Autor | Revisor Requerido | Gate Extra |
|----------------|-------|-------------------|------------|
| Hotfix crítico | Cualquiera | AG-ORCH | Deploy inmediato |
| Feature nueva | AG-FE/BE/GAME | AG-ARCH + AG-QA | Demo script |
| Cambio de API | AG-BE/ARCH | AG-ARCH + consumers | Contract test |
| UI/UX change | AG-FE | AG-BA + AG-QA | Visual regression |
| Cálculo clínico | AG-GAME | AG-QA + clinical validation | Golden master |
| Security fix | AG-SEC | AG-ARCH + AG-ORCH | Pen test |
| Infrastructure | AG-ORCH | AG-SEC | Terraform plan |

---

## 4. Checklist de PR (Template)

```markdown
## Descripción
<!-- Qué cambia y por qué -->

## Tipo de Cambio
- [ ] 🆕 Feature nueva
- [ ] 🐛 Bug fix
- [ ] ♻️ Refactor
- [ ] 📚 Documentación
- [ ] 🔒 Seguridad

## Checklist Obligatorio
- [ ] Spec existe y está aprobada
- [ ] Tests unitarios añadidos/actualizados
- [ ] Tests de integración pasan
- [ ] E2E smoke test pasa
- [ ] Documentación actualizada
- [ ] Sin secrets hardcodeados
- [ ] Feature flag implementado (si aplica)
- [ ] Golden master actualizado (si aplica)
- [ ] Demo script preparado

## Screenshots / Recordings
<!-- Si hay cambios visuales -->

## Dependencias
<!-- PRs relacionadas que deben mergearse antes -->

## Rollback Plan
<!-- Cómo revertir si algo falla -->
```

---

## 5. Métricas de Salud del Proyecto

| Métrica | Target | Alerta |
|---------|--------|--------|
| Cobertura de código | ≥ 80% | < 75% |
| Tiempo de CI | < 20 min | > 30 min |
| PRs abiertas | < 10 | > 15 |
| Edad promedio de PR | < 3 días | > 5 días |
| Defectos escapados/sprint | < 2 | > 5 |
| Golden master failures | 0% | > 0% |

---

## 6. Enforcement Automático

### GitHub Actions / CI Pipeline

```yaml
name: Quality Gates

on:
  pull_request:
    branches: [main, develop]

jobs:
  gate-0-lint-typecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck

  gate-1-build:
    needs: gate-0-lint-typecheck
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run build
      - run: npm audit --audit-level=high

  gate-2-tests:
    needs: gate-1-build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run test:coverage
      - run: npm run test:integration
      - run: npm run test:e2e:smoke

  gate-3-security:
    needs: gate-1-build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npx gitleaks detect
      - run: npm run security:scan

  gate-4-visual:
    needs: gate-2-tests
    if: contains(github.event.pull_request.labels.*.name, 'ui-change')
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm run test:visual

  gate-5-golden-master:
    needs: gate-2-tests
    if: contains(github.event.pull_request.labels.*.name, 'clinical-calc')
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm run test:golden-master
```

---

> [!NOTE]
> Este documento es un contrato vivo. Cualquier modificación requiere aprobación de AG-ORCH y actualización del CI correspondiente.

**Última actualización**: 2025-12-28
**Versión**: 1.0.0
**Aprobado por**: AG-ORCH (pendiente)
