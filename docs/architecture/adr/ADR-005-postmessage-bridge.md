# ADR-005: postMessage para Comunicación Unity↔JS

## Estado
**Aceptado** - 2025-12-28

## Contexto
Unity WebGL se ejecuta en un iframe/canvas y necesita:
- Recibir configuración (settings, calibración)
- Enviar resultados al completar
- Comunicar eventos intermedios (telemetría)

### Opciones consideradas
1. **postMessage API** - Estándar web, seguro
2. **URL parameters** - Solo para inicio, no bidireccional
3. **Shared memory** - Complejo, WebAssembly specific

## Decisión
**postMessage API** como canal de comunicación:
- Shell → Unity: settings, start, pause, stop
- Unity → Shell: results, events, errors

## Protocolo de mensajes

### Shell → Unity
```typescript
interface ShellToUnityMessage {
  type: 'initialize' | 'start' | 'pause' | 'resume' | 'stop';
  payload: {
    settings?: ActivitySettings;
    calibration?: CalibrationProfile;
    sessionId?: string;
  };
}
```

### Unity → Shell
```typescript
interface UnityToShellMessage {
  type: 'ready' | 'started' | 'event' | 'complete' | 'error';
  payload: {
    result?: ActivityResult;
    event?: TelemetryEvent;
    error?: { code: string; message: string };
  };
}
```

## Implementación

### Shell (TypeScript)
```typescript
class UnityBridge {
  private unityInstance: UnityInstance;
  
  sendMessage(msg: ShellToUnityMessage) {
    this.unityInstance.SendMessage(
      'GameController',
      'OnShellMessage',
      JSON.stringify(msg)
    );
  }
  
  handleUnityMessage(event: MessageEvent) {
    const msg = JSON.parse(event.data) as UnityToShellMessage;
    switch (msg.type) {
      case 'complete':
        this.emit('complete', msg.payload.result);
        break;
      // ...
    }
  }
}
```

### Unity (C#)
```csharp
public class GameController : MonoBehaviour {
    [DllImport("__Internal")]
    private static extern void SendToShell(string message);
    
    public void OnShellMessage(string json) {
        var msg = JsonUtility.FromJson<ShellMessage>(json);
        // Handle message...
    }
    
    public void SendComplete(ActivityResult result) {
        var msg = new UnityMessage {
            type = "complete",
            payload = new { result = result }
        };
        SendToShell(JsonUtility.ToJson(msg));
    }
}
```

## Consecuencias
### Positivas
- Seguro (same-origin o configurado)
- Bidireccional
- Asíncrono

### Negativas
- Serialización JSON en cada mensaje
- Debugging más complejo
