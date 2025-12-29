# ADR-001: Angular con HashLocationStrategy para Portal Clínico

## Estado
**Aceptado** - 2025-12-28

## Contexto
Necesitamos elegir un framework frontend para el Portal Clínico que replique con alta fidelidad el comportamiento observado en BYNOCS.

### Evidencia observada
- URLs del portal: `my.bynocs.com/customer/#/Patient/ViewAllPatients`
- Patrón de hash routing: `/#/Patient/Treatment/:id`
- Navegación tipo SPA con tabs

### Opciones consideradas
1. **Angular + HashLocationStrategy** - Framework enterprise con routing hash nativo
2. **React + HashRouter** - Flexible pero requiere más configuración
3. **Vue + hash mode** - Ligero pero menos adopción enterprise

## Decisión
**Angular (última LTS)** con:
- `HashLocationStrategy` para routing
- Angular Material para componentes UI
- Estructura modular por feature

## Justificación
1. **Patrón de URLs idéntico** al observado en BYNOCS
2. **Formularios complejos** (Clinical Findings, Questionnaire) → Reactive Forms
3. **Arquitectura enterprise** (guards, interceptors, services, modules)
4. **Material Design** acelera UI tipo portal clínico

## Consecuencias
### Positivas
- Alta fidelidad visual y de navegación
- Curva de adopción predecible para desarrolladores
- TypeScript strict por defecto

### Negativas
- Bundle size mayor que alternativas
- Menor flexibilidad que React en algunos patrones

## Notas de implementación
```typescript
// app.module.ts
@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      useHash: true,
      scrollPositionRestoration: 'enabled'
    })
  ]
})
export class AppModule { }
```
