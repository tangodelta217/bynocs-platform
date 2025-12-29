# ADR-008: Feature Flags para Rollout Gradual

## Estado
**Aceptado** - 2025-12-28

## Contexto
Con 14 diagnósticos + 10 juegos + múltiples features del portal, necesitamos:
- Deploy sin activar features incompletas
- Rollout gradual por organización
- Rollback rápido sin redeploy
- A/B testing futuro

## Decisión
**Feature flags** con configuración por entorno y por organización:

```typescript
interface FeatureFlags {
  // Diagnósticos
  DIAG_HETEROPHORIA: boolean;
  DIAG_ACCOMMODATION: boolean;
  DIAG_VERGENCE: boolean;
  DIAG_W4DT: boolean;
  DIAG_VISUAL_FUNCTIONS: boolean;
  DIAG_COLOUR_VISION: boolean;
  DIAG_STEREOPSIS: boolean;
  DIAG_EYE_MOVEMENTS: boolean;
  DIAG_VISUAL_MEMORY: boolean;
  DIAG_ANISEIKONIA: boolean;  // Beta
  DIAG_EOM_FUNCTION: boolean; // Beta
  
  // Terapias
  THERAPY_SUPER_BALL: boolean;
  THERAPY_SUPER_CAR: boolean;
  THERAPY_SUPER_COIN: boolean;
  // ...
  
  // Features
  REPORTS_PDF_EXPORT: boolean;
  CALIBRATION_V2: boolean;
}
```

## Niveles de configuración
1. **Entorno** (development/staging/production)
2. **Organización** (overrides por org)
3. **Usuario** (overrides por user, futuro)

## Implementación
```typescript
// Backend
@Injectable()
export class FeatureFlagService {
  async isEnabled(flag: string, context: { orgId: string; userId?: string }): Promise<boolean> {
    // 1. Check org-level override
    const orgOverride = await this.getOrgOverride(flag, context.orgId);
    if (orgOverride !== null) return orgOverride;
    
    // 2. Check environment default
    return this.getEnvDefault(flag);
  }
}

// Guard usage
@UseGuards(FeatureFlagGuard('DIAG_ANISEIKONIA'))
@Post('aniseikonia/result')
async saveAniseikoniaResult() { ... }
```

```typescript
// Frontend
@Component({...})
export class DiagnosticsTabComponent {
  showAniseikonia$ = this.featureService.isEnabled('DIAG_ANISEIKONIA');
}
```

## Consecuencias
### Positivas
- Deploy continuo sin riesgo
- Rollback instantáneo
- Testing en producción controlado

### Negativas
- Código condicional (cleanup necesario)
- Complejidad de configuración
