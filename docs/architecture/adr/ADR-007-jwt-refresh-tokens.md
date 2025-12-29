# ADR-007: JWT con Refresh Tokens para Autenticación

## Estado
**Aceptado** - 2025-12-28

## Contexto
El sistema requiere:
- Sesiones seguras para portal y activity player
- Tokens de sesión para actividades (corta duración)
- Invalidación en logout
- Multitenancy por organización

## Decisión
**JWT + Refresh Tokens**:
- Access token: 15 min, stateless
- Refresh token: 7 días, almacenado en Redis
- Activity session token: 30 min, scoped a actividad

## Flujo de autenticación
```
Login → { accessToken (15m), refreshToken (7d) }
         ↓
Portal usa accessToken en header Authorization
         ↓
Cuando expira → POST /auth/refresh con refreshToken
         ↓
Nuevo accessToken
         ↓
Logout → Invalida refreshToken en Redis
```

## Token de sesión para Activity Player
```typescript
interface ActivitySessionToken {
  sub: string;          // userId
  org: string;          // orgId
  pat: string;          // patientId
  run: string;          // runId (diagnostic) o sessionId (therapy)
  act: string;          // activityId
  exp: number;          // 30 min from now
  iat: number;
}
```

## Implementación NestJS
```typescript
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get('JWT_SECRET'),
      ignoreExpiration: false,
    });
  }

  async validate(payload: JwtPayload) {
    return { userId: payload.sub, orgId: payload.org, role: payload.role };
  }
}
```

## Consecuencias
### Positivas
- Stateless para accessToken (escalable)
- Refresh permite sesiones largas seguras
- Activity token limita scope

### Negativas
- Complejidad de refresh flow
- Redis dependency para invalidación
