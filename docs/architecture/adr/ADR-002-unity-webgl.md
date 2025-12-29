# ADR-002: Unity WebGL para Actividades Diagnósticas y Terapéuticas

## Estado
**Aceptado** - 2025-12-28

## Contexto
Necesitamos implementar 14 pruebas diagnósticas y 10 juegos terapéuticos con:
- Estímulos dicópticos/anaglíficos (rojo/azul por ojo)
- Timing preciso
- Interacción por teclado
- Renderizado WebGL
- UI de settings y resultados

### Evidencia observada
- URL: `/customer/gameframework/index.html?...` con token largo
- Help page con sección "WebGL settings"
- Recomendación de Google Chrome
- Overlays de telemetría (Time, Level, Score, logMAR)

## Decisión
**Unity WebGL** como motor de actividades, con un **shell web (HTML+TS)** que:
1. Renderiza pantalla de Settings dinámicamente
2. Carga el build Unity WebGL correspondiente
3. Comunica vía postMessage
4. Persiste resultados vía API

## Justificación
1. **Timing preciso** - Unity tiene game loop optimizado
2. **Pipeline dicóptico** - Render por canal de color nativo
3. **Actividades como plugins** - Un proyecto Unity por actividad o escenas
4. **Look & feel** - Matches exacto con BYNOCS observado
5. **Desarrollo paralelo** - Múltiples actividades simultáneas

## Alternativa rechazada
**JS puro (Canvas/WebGL nativo)**:
- Requiere construir motor desde cero
- Mayor riesgo técnico
- Más tiempo de desarrollo

## Consecuencias
### Positivas
- Desarrollo rápido de actividades
- Testing en Unity Editor
- Assets reutilizables entre actividades

### Negativas
- Bundles grandes (~10-50MB por actividad)
- Requiere conocimiento de C#/Unity
- Build time para WebGL

## Arquitectura del bridge

```
┌─────────────────────────────────────────────────────────┐
│                    Activity Player Shell                 │
│  ┌────────────────┐  ┌────────────────┐  ┌───────────┐ │
│  │ Settings Screen│  │ Unity Canvas   │  │ Results   │ │
│  │ (Dynamic Form) │  │ (WebGL)        │  │ Modal     │ │
│  └───────┬────────┘  └───────┬────────┘  └─────┬─────┘ │
│          │                   │                  │       │
│          v                   v                  v       │
│  ┌─────────────────────────────────────────────────────┐│
│  │                   UnityBridge.ts                     ││
│  │  - loadActivity(id, settings)                       ││
│  │  - sendMessage(method, data)                        ││
│  │  - onActivityComplete(callback)                     ││
│  └─────────────────────────────────────────────────────┘│
│                          │ postMessage                   │
│                          v                               │
│  ┌─────────────────────────────────────────────────────┐│
│  │                   Unity WebGL                        ││
│  │  - GameController.cs                                ││
│  │  - Initialize(settingsJson)                         ││
│  │  - SendResultToJS(resultJson)                       ││
│  └─────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────┘
```

## Notas de implementación

### JS → Unity
```typescript
unityInstance.SendMessage('GameController', 'Initialize', JSON.stringify(settings));
```

### Unity → JS (via .jslib)
```csharp
// Plugins/WebGLBridge.jslib
mergeInto(LibraryManager.library, {
    SendResultToJS: function(resultPtr) {
        var result = UTF8ToString(resultPtr);
        window.UnityBridge.onActivityComplete(result);
    }
});
```
