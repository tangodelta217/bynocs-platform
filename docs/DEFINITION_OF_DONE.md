# ✅ DEFINITION OF DONE - BYNOCS Clone Project

> Una feature NO está terminada hasta que cumple **todos** los criterios de esta definición.

---

## 1. Definición General de "Terminado"

### 1.1 Por User Story / Feature

| Categoría | Criterio | Evidencia Requerida |
|-----------|----------|---------------------|
| **Spec** | Especificación aprobada en `docs/specs/` | Link a documento |
| **Contrato** | API/eventos definidos en `contracts/` | Archivo de contrato |
| **Implementación** | Código funcional, linted, tipado | PR mergeada |
| **Unit Tests** | ≥80% cobertura del nuevo código | Reporte de coverage |
| **Integration Tests** | APIs/servicios probados end-to-end | Tests pasando en CI |
| **E2E Test** | Happy path automatizado | Playwright/Cypress test |
| **Documentación** | README, JSDoc, changelog actualizado | Archivos actualizados |
| **Demo Script** | Guión para demostrar la feature | `demos/{feature}.md` |
| **Review** | Aprobación de revisor designado | PR approval |
| **Golden Master** | Comparación con outputs esperados (si aplica) | Test pasando |

### 1.2 Por Tipo de Componente

#### Portal Clínico (Frontend)

```markdown
- [ ] Componente renderiza correctamente
- [ ] Estados: loading, error, empty, data
- [ ] Responsive (desktop obligatorio, tablet deseable)
- [ ] Accesibilidad básica (ARIA, keyboard nav)
- [ ] Internacionalización preparada (i18n keys)
- [ ] Storybook story creada
- [ ] Visual regression baseline guardada
- [ ] Integración con API mock probada
- [ ] Integración con API real probada
```

#### Backend (API/Servicios)

```markdown
- [ ] Endpoint implementado según OpenAPI spec
- [ ] Validación de inputs (Zod/Joi/class-validator)
- [ ] Manejo de errores estandarizado
- [ ] Logging estructurado
- [ ] Rate limiting configurado
- [ ] Autenticación/autorización verificada
- [ ] Tests de contrato pasando
- [ ] Documentación Swagger actualizada
- [ ] Migración de DB (si aplica) incluida
```

#### Activity Player (WebGL/Juegos)

```markdown
- [ ] Settings screen funcional
- [ ] Input mapping documentado en Help
- [ ] Calibración aplicada correctamente
- [ ] Estímulos dicópticos renderizando
- [ ] Telemetría capturando eventos
- [ ] Resultados calculándose correctamente
- [ ] Resultados persistiéndose al backend
- [ ] Performance: 60fps en hardware mínimo
- [ ] Fallback/error si WebGL no soportado
- [ ] Golden master de resultados validado
```

---

## 2. Definición por Capa del Proyecto

### 2.1 Capa de Datos

| Criterio | Descripción |
|----------|-------------|
| Schema definido | Migración en `migrations/` |
| Validación | Constraints en DB + validación en código |
| Índices | Queries críticos optimizados |
| Seed data | Fixtures para desarrollo y tests |
| Rollback | Migración reversible probada |

### 2.2 Capa de Negocio

| Criterio | Descripción |
|----------|-------------|
| Lógica aislada | Sin dependencia directa de framework |
| Tests unitarios | Casos edge documentados |
| Inmutabilidad | Sin side effects inesperados |
| Logging | Trazabilidad de decisiones |
| Métricas clínicas | Fórmulas documentadas y validadas |

### 2.3 Capa de Presentación

| Criterio | Descripción |
|----------|-------------|
| Design system | Usa componentes del sistema |
| Estados UI | Loading/Error/Empty/Success |
| Feedback | Mensajes claros al usuario |
| Performance | LCP < 2.5s, FID < 100ms |
| Cross-browser | Chrome obligatorio, Firefox/Edge deseable |

---

## 3. Checklist por Feature Type

### 3.1 Nueva Pantalla de Portal

```markdown
## Feature: [Nombre de la pantalla]

### Especificación
- [ ] Wireframe/mockup aprobado
- [ ] User flows documentados
- [ ] Data requirements definidos
- [ ] API contracts creados

### Implementación
- [ ] Componentes creados
- [ ] Routing configurado
- [ ] Estado local/global implementado
- [ ] API integration completa
- [ ] Error handling implementado

### Testing
- [ ] Unit tests para lógica
- [ ] Component tests (RTL/Testing Library)
- [ ] E2E test del flujo completo
- [ ] Visual regression baseline

### Documentación
- [ ] Storybook stories
- [ ] JSDoc en componentes públicos
- [ ] README de la feature
- [ ] Demo script

### Review
- [ ] Code review aprobado
- [ ] QA manual sign-off
- [ ] UX review (si aplica)
```

### 3.2 Nueva Prueba Diagnóstica

```markdown
## Feature: [Nombre del test diagnóstico]

### Especificación
- [ ] Protocolo clínico documentado
- [ ] Inputs/outputs definidos
- [ ] Fórmulas de cálculo especificadas
- [ ] Rangos de referencia establecidos
- [ ] Keyboard mapping definido

### Implementación - Activity Player
- [ ] Settings screen implementada
- [ ] Instrucciones/pre-checks implementados
- [ ] Estímulo visual renderizando
- [ ] Input handling funcionando
- [ ] Cálculo de métricas implementado
- [ ] Pantalla de resultados funcionando

### Implementación - Backend
- [ ] Endpoint para guardar resultados
- [ ] Validación de resultados
- [ ] Consumo de licencias (si aplica)
- [ ] Integración con Reports

### Testing
- [ ] Unit tests de cálculos clínicos
- [ ] E2E: settings → ejecución → resultados → reporte
- [ ] Golden master de resultados típicos
- [ ] Edge cases clínicos probados

### Validación Clínica
- [ ] Comparación con BYNOCS original
- [ ] Sign-off de AG-QA
- [ ] Documentación de equivalencia
```

### 3.3 Nuevo Juego Terapéutico

```markdown
## Feature: [Nombre del juego]

### Especificación
- [ ] Mecánicas de juego documentadas
- [ ] Parámetros configurables definidos
- [ ] Keyboard mapping especificado
- [ ] Métricas a capturar listadas

### Implementación
- [ ] Settings screen implementada
- [ ] Help/instrucciones implementadas
- [ ] Game loop funcional
- [ ] Estímulos dicópticos correctos
- [ ] Telemetría capturando
- [ ] Scoring funcionando
- [ ] Resultados persistiendo

### Testing
- [ ] Gameplay test manual
- [ ] Performance test (60fps)
- [ ] E2E: asignar → jugar → ver resultados
- [ ] Comparación con comportamiento original

### Polish
- [ ] Narrativa/UI coherente
- [ ] Feedback visual/sonoro
- [ ] Pause/resume funcionando
- [ ] Graceful exit handling
```

---

## 4. Criterios de Aceptación por Rol

### AG-BA (Analyst)
- [ ] Spec cubre todas las pantallas del flujo
- [ ] Casos edge documentados
- [ ] Criterios de aceptación claros
- [ ] Comparación con BYNOCS original incluida

### AG-ARCH (Architect)
- [ ] Diseño sigue ADRs establecidos
- [ ] Contratos completos y versionados
- [ ] No se introducen dependencias nuevas sin justificación
- [ ] NFRs cumplidos

### AG-FE/BE/GAME (Developers)
- [ ] Código sigue guías de estilo
- [ ] Tests escritos antes o durante implementación
- [ ] Sin TODOs ni código comentado
- [ ] Performance dentro de presupuesto

### AG-QA (Quality)
- [ ] Tests automatizados cubren happy path + edge cases
- [ ] Golden master actualizado si hay cambios
- [ ] Regresión visual establecida
- [ ] No defectos bloqueantes

### AG-SEC (Security)
- [ ] Sin vulnerabilidades conocidas
- [ ] Datos sensibles protegidos
- [ ] Autenticación/autorización correcta
- [ ] Logs no exponen PII

### AG-ORCH (Orchestrator)
- [ ] Feature alineada con roadmap
- [ ] Documentación completa
- [ ] Demo exitosa
- [ ] Listo para release

---

## 5. Definition of Done - Sprint Level

Al final de cada sprint:

```markdown
## Sprint DoD Checklist

### Entregables
- [ ] Todas las features planeadas cumplen DoD individual
- [ ] Demo del sprint preparada y ejecutada
- [ ] Backlog actualizado con learnings

### Calidad
- [ ] Cobertura de tests ≥ 80%
- [ ] 0 defectos bloqueantes abiertos
- [ ] CI pipeline verde en todas las ramas

### Documentación
- [ ] CHANGELOG actualizado
- [ ] Docs técnicos al día
- [ ] Decisiones arquitectónicas documentadas

### Operaciones
- [ ] Ambiente de staging actualizado
- [ ] Smoke tests pasando en staging
- [ ] Plan de rollback probado
```

---

## 6. Estados de una Feature

```mermaid
stateDiagram-v2
    [*] --> Specified: AG-BA
    Specified --> Designed: AG-ARCH
    Designed --> InDevelopment: AG-FE/BE/GAME
    InDevelopment --> InReview: Dev complete
    InReview --> InQA: Code approved
    InQA --> ReadyForDemo: QA passed
    ReadyForDemo --> Done: Demo approved
    
    InReview --> InDevelopment: Changes requested
    InQA --> InDevelopment: Defects found
    ReadyForDemo --> InDevelopment: Demo failed
```

---

## 7. Excepciones y Escalamiento

### Situaciones que Permiten Excepciones

| Situación | Qué se puede relajar | Quién aprueba |
|-----------|---------------------|---------------|
| Hotfix crítico | Tests, demo script | AG-ORCH |
| Spike/PoC | Full tests, docs | AG-ARCH |
| Dependencia bloqueante | Timeline | AG-ORCH + stakeholder |

### Proceso de Escalamiento

1. Developer identifica que no puede cumplir DoD
2. Notifica a AG-ORCH con justificación
3. AG-ORCH decide: extender timeline, reducir scope, o aprobar excepción
4. Excepción se documenta y se crea ticket de deuda

---

> [!WARNING]
> Las features "casi terminadas" no se cuentan como terminadas. Si no cumple DoD completo, permanece en backlog.

**Última actualización**: 2025-12-28
**Versión**: 1.0.0
**Aprobado por**: AG-ORCH (pendiente)
