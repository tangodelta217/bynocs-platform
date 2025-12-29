# ADR-003: NestJS como Framework Backend

## Estado
**Aceptado** - 2025-12-28

## Contexto
Necesitamos un backend que soporte:
- API REST para portal y activity player
- Autenticación JWT con refresh tokens
- RBAC por organización
- Transacciones ACID para licencias
- Generación de reportes PDF

## Decisión
**NestJS** con TypeScript, estructura modular, y:
- TypeORM para PostgreSQL
- Passport para autenticación
- Bull para job queues (reportes)

## Justificación
1. **TypeScript nativo** - Type safety end-to-end con frontend
2. **Decoradores** - Controllers, Guards, Pipes declarativos
3. **Modular** - Separación clara por dominio
4. **Ecosystem** - Integración con OpenAPI, testing, etc.

## Estructura de módulos
```
src/
├── modules/
│   ├── auth/           # JWT, guards, strategies
│   ├── patients/       # CRUD pacientes
│   ├── clinical/       # Clinical findings
│   ├── diagnostics/    # Packages, tests, results
│   ├── therapy/        # Sessions, games
│   ├── licenses/       # Wallet, transactions
│   ├── calibration/    # Profiles
│   └── reports/        # PDF generation, export
├── common/
│   ├── guards/
│   ├── filters/
│   ├── interceptors/
│   └── decorators/
└── main.ts
```

## Consecuencias
### Positivas
- Desarrollo rápido con boilerplate mínimo
- Testing integrado (Jest)
- Documentación OpenAPI automática

### Negativas
- Learning curve para decoradores
- Overhead vs Express puro
