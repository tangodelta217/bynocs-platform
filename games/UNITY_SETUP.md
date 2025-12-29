# Unity WebGL Project Setup Guide

This guide explains how to create and build the Unity WebGL project for BYNOCS activities.

## Prerequisites

- Unity Hub installed
- Unity 2022.3 LTS (or later 2022.x)
- WebGL Build Support module installed

## Quick Start

### 1. Create Unity Project

```bash
# Via Unity Hub or command line:
Unity -createProject "C:\path\to\BYNOCS F\games\unity-project" -platform webgl
```

### 2. Copy Shared Scripts

Copy these folders into `Assets/`:

```
games/shared/
├── Scripts/
│   ├── Bridge/
│   │   ├── WebGLBridge.cs
│   │   └── JSBridge.cs (existing)
│   ├── Core/
│   │   └── GameManager.cs
│   └── Activities/
│       └── HeterophoriaManager.cs
└── Plugins/
    └── WebGL/
        └── bridge.jslib
```

### 3. Create Scene Structure

For each activity (e.g., `heterophoria`):

1. Create scene: `Assets/Scenes/Heterophoria.unity`
2. Add empty GameObject named `GameManager`
3. Attach `HeterophoriaManager` component
4. Setup UI elements (Canvas, Text, etc.)

### 4. Configure Build Settings

1. File → Build Settings
2. Select **WebGL** platform
3. Click **Player Settings**:
   - Company Name: `BYNOCS`
   - Product Name: `heterophoria` (or activity ID)
   - Compression Format: **Gzip** (recommended)
   - Code Optimization: **Shorter Build Time** (for dev)

### 5. Build

```
Build location: apps/activity-player/public/unity/heterophoria/
```

After build, you'll have:
```
apps/activity-player/public/unity/heterophoria/
├── Build/
│   ├── heterophoria.loader.js
│   ├── heterophoria.framework.js
│   ├── heterophoria.wasm
│   └── heterophoria.data
└── StreamingAssets/ (if any)
```

## Communication Protocol

### Web → Unity

```javascript
// Send settings
unityInstance.SendMessage('GameManager', 'InitializeFromWeb', settingsJson);

// Start activity
unityInstance.SendMessage('GameManager', 'StartActivity', '');

// Pause/Resume/Abort
unityInstance.SendMessage('GameManager', 'PauseActivity', '');
unityInstance.SendMessage('GameManager', 'ResumeActivity', '');
unityInstance.SendMessage('GameManager', 'AbortActivity', '');
```

### Unity → Web

Unity calls JavaScript via `bridge.jslib`:

```csharp
// Signal ready
WebGLBridge.SignalReady();

// Send started
WebGLBridge.NotifyStarted();

// Send progress (0-100)
WebGLBridge.NotifyProgress(50f);

// Send completion with results
WebGLBridge.NotifyCompleted(resultsObject);

// Send error
WebGLBridge.NotifyError("Error message");
```

### Message Types

| Type | Direction | Payload |
|------|-----------|---------|
| `READY` | Unity → Web | null |
| `STARTED` | Unity → Web | null |
| `PROGRESS` | Unity → Web | `{ progress: number }` |
| `COMPLETED` | Unity → Web | `{ score, duration, ... }` |
| `ERROR` | Unity → Web | `{ message: string }` |

## Testing Without Unity

The Activity Player includes fallback for missing Unity builds:

1. Shows error message with path hint
2. Allows manual testing of web↔API flow

## File Structure

```
games/
├── shared/                          # Shared Unity scripts
│   ├── Scripts/
│   │   ├── Bridge/                  # Web communication
│   │   │   ├── WebGLBridge.cs
│   │   │   └── JSBridge.cs
│   │   ├── Core/                    # Base classes
│   │   │   └── GameManager.cs
│   │   ├── Activities/              # Activity implementations
│   │   │   └── HeterophoriaManager.cs
│   │   └── Diagnostics/             # Diagnostic-specific (existing)
│   └── Plugins/
│       └── WebGL/
│           └── bridge.jslib
└── unity-project/                   # Actual Unity project (create locally)
    ├── Assets/
    ├── ProjectSettings/
    └── Packages/

apps/activity-player/
├── src/
│   ├── lib/
│   │   └── unity-bridge.ts          # JS bridge
│   └── components/
│       └── UnityLoader.tsx          # React component
└── public/
    └── unity/
        └── heterophoria/            # WebGL build output
```
