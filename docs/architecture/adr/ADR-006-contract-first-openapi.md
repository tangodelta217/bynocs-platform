# ADR-006: Contract-First Development con OpenAPI

## Estado
**Aceptado** - 2025-12-28

## Contexto
Múltiples consumidores de la API:
- Portal clínico (Angular)
- Activity Player shell
- Potenciales integraciones futuras

Necesitamos mantener frontend y backend sincronizados.

## Decisión
**Contract-first** con OpenAPI 3.0:
1. Definir `openapi.yaml` antes de implementar
2. Generar clientes TypeScript automáticamente
3. Validar requests/responses contra schema
4. Documentación Swagger automática

## Workflow
```
openapi.yaml → openapi-generator → 
  ├── apps/portal/src/api-client/
  ├── apps/activity-player/src/api-client/
  └── apps/api/src/dto/ (validación)
```

## Herramientas
- `@nestjs/swagger` - Decoradores y generación
- `openapi-generator-cli` - Generación de clientes
- `tsoa` o `zod-to-openapi` - Alternativas

## Consecuencias
### Positivas
- Breaking changes detectados en CI
- Documentación siempre actualizada
- Type safety end-to-end

### Negativas
- Paso adicional en build
- Curva de aprendizaje OpenAPI
