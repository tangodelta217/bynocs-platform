# BYNOCS Clone

> Clinical Vision Platform Clone - Portal + Activity Player + Diagnostics + Therapy Games

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0
- Docker & Docker Compose
- Git

### Setup

```bash
# Clone the repository
git clone https://github.com/tangodelta217/bynocs-platform.git
cd bynocs-platform

# Install dependencies
pnpm install

# Copy environment variables
cp .env.example .env

# Start infrastructure (PostgreSQL, Redis, MinIO, MailHog)
pnpm docker:up

# Run database migrations
pnpm db:migrate

# Seed with sample data
pnpm db:seed

# Start all apps in development mode
pnpm dev
```

### Access Points

| Service | URL | Description |
|---------|-----|-------------|
| Portal | http://localhost:4200 | Clinical Portal (Angular) |
| Activity Player | http://localhost:4300 | Game Framework |
| API | http://localhost:3000 | Backend REST API |
| API Docs | http://localhost:3000/api | Swagger UI |
| MailHog | http://localhost:8025 | Email testing UI |
| MinIO | http://localhost:9001 | S3 Console |

## 📁 Project Structure

```
bynocs-clone/
├── apps/
│   ├── portal/           # Angular clinical portal
│   ├── activity-player/  # Game framework shell
│   └── api/              # NestJS backend
├── packages/
│   ├── contracts/        # API types & schemas
│   ├── shared/           # Shared utilities
│   └── i18n/             # Translations
├── games/                # Unity WebGL projects
├── docs/                 # Documentation
├── infra/                # Docker, K8s, Terraform
└── tests/                # E2E & Golden Master tests
```

## 🛠 Development

### Commands

```bash
# Development
pnpm dev              # Start all apps
pnpm dev:api          # Start API only
pnpm dev:portal       # Start Portal only
pnpm dev:player       # Start Activity Player only

# Quality
pnpm lint             # Run ESLint
pnpm typecheck        # Run TypeScript check
pnpm test             # Run unit tests
pnpm test:e2e         # Run E2E tests
pnpm test:e2e:smoke   # Run smoke tests only

# i18n
pnpm i18n:validate    # Validate translation files
pnpm i18n:missing     # Find missing translations

# Database
pnpm db:migrate       # Run migrations
pnpm db:seed          # Seed sample data
pnpm db:reset         # Reset database

# Docker
pnpm docker:up        # Start infrastructure
pnpm docker:down      # Stop infrastructure
pnpm docker:logs      # View logs
```

### Commit Convention

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

feat(portal): add patient list filtering
fix(api): correct license consumption logic
docs(readme): update setup instructions
i18n(portal): add French translations
```

**Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `revert`, `i18n`

**Scopes:** `portal`, `player`, `api`, `contracts`, `i18n`, `shared`, `unity`, `infra`, `ci`, `deps`

## 🌍 Internationalization

Supported locales: `en-US`, `es-ES`, `fr-FR`, `it-IT`, `de-DE`, `pt-PT`

```bash
# Validate translations
pnpm i18n:validate

# Check for missing keys
pnpm i18n:missing
```

Translation files are in `packages/i18n/locales/{locale}/`.

## 🧪 Testing

### Unit Tests
```bash
pnpm test           # All packages
pnpm test:cov       # With coverage
```

### E2E Tests
```bash
pnpm test:e2e       # Full suite
pnpm test:e2e:smoke # Smoke tests only
```

### Golden Master Tests
```bash
pnpm test:golden-master
```

## 📚 Documentation

- [Architecture (C4)](./docs/architecture/c4/C4_DIAGRAMS.md)
- [ADRs](./docs/architecture/adr/)
- [Feature Parity Matrix](./docs/parity_matrix.md)
- [Quality Gates](./docs/QUALITY_GATES.md)
- [Test Strategy](./docs/TEST_STRATEGY.md)

## 📄 License

Proprietary - All rights reserved
