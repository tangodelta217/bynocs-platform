# Monorepo Structure - BYNOCS Clone

## Estructura Completa

```
bynocs-clone/
├── .github/
│   └── workflows/
│       ├── ci.yml                    # Lint, test, build
│       ├── e2e.yml                   # E2E tests
│       └── deploy.yml                # Deploy to staging/prod
│
├── apps/
│   ├── portal/                       # Angular SPA (Portal Clínico)
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── core/             # Singleton services, guards
│   │   │   │   │   ├── auth/
│   │   │   │   │   ├── guards/
│   │   │   │   │   └── interceptors/
│   │   │   │   ├── shared/           # Shared components, pipes
│   │   │   │   │   ├── components/
│   │   │   │   │   ├── directives/
│   │   │   │   │   └── pipes/
│   │   │   │   ├── features/         # Feature modules
│   │   │   │   │   ├── patients/
│   │   │   │   │   │   ├── patient-list/
│   │   │   │   │   │   ├── patient-detail/
│   │   │   │   │   │   │   ├── information-tab/
│   │   │   │   │   │   │   ├── clinical-tab/
│   │   │   │   │   │   │   ├── diagnostics-tab/
│   │   │   │   │   │   │   ├── therapy-tab/
│   │   │   │   │   │   │   └── reports-tab/
│   │   │   │   │   │   └── patients.module.ts
│   │   │   │   │   ├── calibration/
│   │   │   │   │   └── profile/
│   │   │   │   ├── layout/           # Header, sidebar, layout
│   │   │   │   ├── app.component.ts
│   │   │   │   ├── app.module.ts
│   │   │   │   └── app-routing.module.ts
│   │   │   ├── assets/
│   │   │   ├── environments/
│   │   │   └── styles/
│   │   ├── angular.json
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   ├── activity-player/              # Activity Player Shell
│   │   ├── src/
│   │   │   ├── core/
│   │   │   │   ├── ActivityEngine.ts
│   │   │   │   ├── ConfigLoader.ts
│   │   │   │   ├── SessionManager.ts
│   │   │   │   └── CalibrationAdapter.ts
│   │   │   ├── bridge/
│   │   │   │   ├── UnityBridge.ts
│   │   │   │   └── ResultUploader.ts
│   │   │   ├── ui/
│   │   │   │   ├── SettingsScreen.ts
│   │   │   │   ├── InstructionsScreen.ts
│   │   │   │   ├── AlignmentScreen.ts
│   │   │   │   ├── ResultsModal.ts
│   │   │   │   └── HelpPage.ts
│   │   │   ├── styles/
│   │   │   ├── index.html
│   │   │   ├── help.html
│   │   │   └── main.ts
│   │   ├── public/
│   │   │   └── games/                # Unity WebGL builds mounted here
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   └── api/                          # NestJS Backend
│       ├── src/
│       │   ├── modules/
│       │   │   ├── auth/
│       │   │   │   ├── auth.controller.ts
│       │   │   │   ├── auth.service.ts
│       │   │   │   ├── auth.module.ts
│       │   │   │   ├── strategies/
│       │   │   │   │   ├── jwt.strategy.ts
│       │   │   │   │   └── local.strategy.ts
│       │   │   │   ├── guards/
│       │   │   │   │   ├── jwt-auth.guard.ts
│       │   │   │   │   └── roles.guard.ts
│       │   │   │   └── dto/
│       │   │   ├── patients/
│       │   │   │   ├── patients.controller.ts
│       │   │   │   ├── patients.service.ts
│       │   │   │   ├── patients.module.ts
│       │   │   │   ├── entities/
│       │   │   │   │   └── patient.entity.ts
│       │   │   │   └── dto/
│       │   │   ├── clinical/
│       │   │   ├── diagnostics/
│       │   │   │   ├── diagnostics.controller.ts
│       │   │   │   ├── diagnostics.service.ts
│       │   │   │   ├── questionnaire.service.ts
│       │   │   │   ├── test-run.service.ts
│       │   │   │   ├── result.service.ts
│       │   │   │   └── entities/
│       │   │   ├── therapy/
│       │   │   ├── licenses/
│       │   │   │   ├── licenses.controller.ts
│       │   │   │   ├── licenses.service.ts
│       │   │   │   ├── wallet.service.ts
│       │   │   │   ├── transaction.service.ts
│       │   │   │   └── entities/
│       │   │   ├── calibration/
│       │   │   └── reports/
│       │   │       ├── reports.controller.ts
│       │   │       ├── reports.service.ts
│       │   │       ├── pdf-generator.service.ts
│       │   │       └── templates/
│       │   ├── common/
│       │   │   ├── decorators/
│       │   │   ├── filters/
│       │   │   ├── interceptors/
│       │   │   └── pipes/
│       │   ├── config/
│       │   ├── database/
│       │   │   ├── migrations/
│       │   │   └── seeds/
│       │   ├── app.module.ts
│       │   └── main.ts
│       ├── test/
│       ├── nest-cli.json
│       ├── tsconfig.json
│       └── package.json
│
├── games/                            # Unity Projects
│   ├── diagnostics/
│   │   ├── heterophoria/
│   │   │   ├── Assets/
│   │   │   │   ├── Scripts/
│   │   │   │   │   ├── HeterophoriaController.cs
│   │   │   │   │   ├── HeterophoriaSettings.cs
│   │   │   │   │   ├── HeterophoriaResult.cs
│   │   │   │   │   └── InputHandler.cs
│   │   │   │   ├── Scenes/
│   │   │   │   ├── Prefabs/
│   │   │   │   └── Plugins/
│   │   │   │       └── WebGLBridge.jslib
│   │   │   ├── Packages/
│   │   │   ├── ProjectSettings/
│   │   │   └── Builds/               # WebGL output
│   │   │       └── WebGL/
│   │   ├── accommodation/
│   │   ├── fusional-vergence/
│   │   ├── w4dt/
│   │   ├── visual-functions/
│   │   ├── colour-vision/
│   │   ├── stereopsis/
│   │   ├── eye-movements/
│   │   ├── visual-memory/
│   │   ├── aniseikonia/
│   │   └── eom-function/
│   │
│   ├── therapy/
│   │   ├── super-ball/
│   │   ├── super-car/
│   │   ├── super-man/
│   │   ├── super-squad/
│   │   ├── super-coin-catch/
│   │   ├── super-dragon/
│   │   ├── super-jetski/
│   │   ├── find-and-arrange/
│   │   ├── catch-the-patch/
│   │   └── super-bee/
│   │
│   └── shared/                       # Shared Unity packages
│       ├── dichoptic-core/           # Anaglyph rendering
│       ├── input-system/             # Keyboard mapping
│       ├── telemetry/                # Event capture
│       └── bridge/                   # JS communication
│
├── packages/                         # Shared TypeScript packages
│   ├── contracts/
│   │   ├── src/
│   │   │   ├── entities.ts
│   │   │   ├── api.ts
│   │   │   └── index.ts
│   │   ├── schemas/
│   │   │   ├── settings/
│   │   │   └── results/
│   │   ├── activity_catalog.json
│   │   ├── openapi.yaml
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   ├── i18n/                         # 🆕 Internationalization
│   │   ├── locales/
│   │   │   ├── es-ES/
│   │   │   │   ├── portal.json       # Portal UI strings
│   │   │   │   ├── player.json       # Activity Player strings
│   │   │   │   ├── shared.json       # Common strings
│   │   │   │   └── activities/       # Per-activity strings
│   │   │   │       ├── heterophoria.json
│   │   │   │       ├── accommodation.json
│   │   │   │       └── ...
│   │   │   ├── en-US/
│   │   │   │   └── ... (same structure)
│   │   │   ├── fr-FR/
│   │   │   ├── it-IT/
│   │   │   ├── de-DE/
│   │   │   └── pt-PT/
│   │   ├── scripts/
│   │   │   ├── validate.ts           # JSON schema validation
│   │   │   ├── extract-keys.ts       # Extract keys from code
│   │   │   ├── find-missing.ts       # Find missing translations
│   │   │   └── pseudo-locale.ts      # Generate pseudo-locale
│   │   ├── schemas/
│   │   │   └── translation.schema.json
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   ├── shared/
│   │   ├── src/
│   │   │   ├── utils/
│   │   │   ├── constants/
│   │   │   └── types/
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   └── ui-kit/                       # Shared Angular components (optional)
│       ├── src/
│       ├── tsconfig.json
│       └── package.json
│
├── docs/
│   ├── parity_matrix.md
│   ├── traceability.md
│   ├── QUALITY_GATES.md
│   ├── DEFINITION_OF_DONE.md
│   ├── TEST_STRATEGY.md
│   ├── architecture/
│   │   ├── c4/
│   │   │   └── C4_DIAGRAMS.md
│   │   └── adr/
│   │       ├── ADR-001-angular-hash-routing.md
│   │       ├── ADR-002-unity-webgl.md
│   │       ├── ADR-003-nestjs-backend.md
│   │       ├── ADR-004-postgresql-transactions.md
│   │       ├── ADR-005-postmessage-bridge.md
│   │       ├── ADR-006-contract-first-openapi.md
│   │       ├── ADR-007-jwt-refresh-tokens.md
│   │       └── ADR-008-feature-flags.md
│   └── specs/
│       └── (feature specifications)
│
├── infra/
│   ├── docker/
│   │   ├── Dockerfile.portal
│   │   ├── Dockerfile.activity-player
│   │   ├── Dockerfile.api
│   │   └── docker-compose.yml
│   ├── k8s/
│   │   ├── base/
│   │   ├── overlays/
│   │   │   ├── development/
│   │   │   ├── staging/
│   │   │   └── production/
│   │   └── kustomization.yaml
│   └── terraform/
│       └── (infrastructure as code)
│
├── tests/
│   ├── fixtures/
│   │   ├── patients/
│   │   ├── clinical-findings/
│   │   ├── diagnostic-sessions/
│   │   └── therapy-sessions/
│   ├── golden_master/
│   │   ├── heterophoria/
│   │   ├── accommodation/
│   │   └── ...
│   ├── e2e/
│   │   ├── portal/
│   │   ├── activity-player/
│   │   └── integration/
│   └── playwright.config.ts
│
├── scripts/
│   ├── setup.sh
│   ├── build-unity.sh
│   ├── generate-api-client.sh
│   └── seed-db.sh
│
├── .editorconfig
├── .eslintrc.js
├── .prettierrc
├── .gitignore
├── pnpm-workspace.yaml
├── package.json
├── turbo.json                        # Turborepo config
└── README.md
```

## pnpm-workspace.yaml

```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

## turbo.json

```json
{
  "$schema": "https://turbo.build/schema.json",
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**", "Builds/**"]
    },
    "lint": {},
    "typecheck": {},
    "test": {
      "dependsOn": ["build"]
    },
    "test:e2e": {
      "dependsOn": ["build"]
    },
    "dev": {
      "cache": false
    }
  }
}
```

## Root package.json

```json
{
  "name": "bynocs-clone",
  "private": true,
  "scripts": {
    "build": "turbo run build",
    "dev": "turbo run dev --parallel",
    "lint": "turbo run lint",
    "typecheck": "turbo run typecheck",
    "test": "turbo run test",
    "test:e2e": "turbo run test:e2e",
    "test:e2e:smoke": "playwright test --grep @smoke",
    "test:golden-master": "node scripts/golden-master.js",
    "generate:api-client": "openapi-generator-cli generate -i packages/contracts/openapi.yaml -g typescript-axios -o packages/contracts/src/api-client",
    "db:migrate": "pnpm --filter api run migration:run",
    "db:seed": "pnpm --filter api run seed",
    "docker:up": "docker-compose -f infra/docker/docker-compose.yml up -d",
    "docker:down": "docker-compose -f infra/docker/docker-compose.yml down"
  },
  "devDependencies": {
    "turbo": "^1.10.0",
    "@playwright/test": "^1.40.0",
    "@openapitools/openapi-generator-cli": "^2.7.0"
  },
  "engines": {
    "node": ">=18",
    "pnpm": ">=8"
  }
}
```
