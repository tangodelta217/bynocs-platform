# ADR-004: PostgreSQL con Transacciones ACID para Licencias

## Estado
**Aceptado** - 2025-12-28

## Contexto
El sistema de licencias es crítico:
- Balance por organización
- Consumo atómico (Lite=1, Comprehensive=2)
- Sin doble consumo en concurrencia
- Auditoría completa

## Decisión
**PostgreSQL** como base de datos principal con:
- Transacciones ACID para operaciones de licencia
- Row-level locking para wallet
- Foreign keys para integridad referencial
- Índices para queries frecuentes

## Modelo de licencias
```sql
CREATE TABLE license_wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id),
    balance INTEGER NOT NULL DEFAULT 0 CHECK (balance >= 0),
    reserved INTEGER NOT NULL DEFAULT 0 CHECK (reserved >= 0),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE license_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES license_wallets(id),
    type VARCHAR(20) NOT NULL CHECK (type IN ('credit', 'debit', 'reserve', 'release')),
    amount INTEGER NOT NULL,
    reason TEXT NOT NULL,
    correlation_id UUID,  -- runId or sessionId
    actor_user_id UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_transactions_wallet ON license_transactions(wallet_id);
CREATE INDEX idx_transactions_correlation ON license_transactions(correlation_id);
```

## Operación atómica de consumo
```sql
BEGIN;

-- Lock row for update
SELECT balance FROM license_wallets 
WHERE org_id = $1 
FOR UPDATE;

-- Check and update
UPDATE license_wallets 
SET balance = balance - $2, updated_at = NOW()
WHERE org_id = $1 AND balance >= $2;

-- Record transaction
INSERT INTO license_transactions 
  (wallet_id, type, amount, reason, correlation_id, actor_user_id)
VALUES ($3, 'debit', $2, $4, $5, $6);

COMMIT;
```

## Consecuencias
### Positivas
- Garantía ACID para operaciones críticas
- Historial completo de transacciones
- Rollback automático en fallos

### Negativas
- Requiere manejo cuidadoso de locks
- Más complejo que NoSQL para algunos casos
