# ADR-010: Canvas Activities Replace Unity WebGL

## Status
**Accepted** — 2025-12-29

## Context

The original architecture (ADR-002) specified Unity WebGL for diagnostic and therapy activities. During implementation, several blockers emerged:

1. **Skill Gap**: Team lacks Unity expertise; creating projects, scenes, and WebGL builds was a significant friction point
2. **Iteration Speed**: Unity WebGL requires 5-10 min builds per change vs instant Canvas updates
3. **Bundle Size**: Unity WebGL produces 10-40MB per activity vs ~50KB for Canvas
4. **Integration Complexity**: Unity↔Web communication via postMessage adds latency and debugging difficulty
5. **Activity Nature**: BYNOCS activities are predominantly 2D (optotypes, lines, patterns, random-dot stereograms) — no complex 3D physics required

## Decision

**Replace Unity WebGL with HTML5 Canvas/WebGL directly in the Activity Player (React/Vite).**

All diagnostic and therapy activities will be implemented as Canvas-based React components following a standardized **Activity Runtime** contract.

## Consequences

### Positive

- **Faster Iteration**: Hot reload, instant feedback
- **Unified Stack**: TypeScript/React everywhere
- **Smaller Bundles**: Order of magnitude reduction
- **Easier Testing**: Standard web testing tools (Playwright, Jest)
- **Single Deployment**: No separate Unity build pipeline

### Negative

- **No Unity Asset Store**: Must implement all visual effects from scratch
- **Performance Ceiling**: Complex particle systems may require WebGL shaders
- **Team Learning**: Must master Canvas/WebGL optimization

### Neutral

- Random-dot stereograms and anaglyphic rendering are feasible in Canvas
- Eye tracking integration unchanged (if added later)

## Required Changes

### Architecture Updates

1. **Container Level**: Remove "Unity WebGL Builds" container; Activity Player now contains "Canvas Activities Runtime"

2. **Component Level** (inside Activity Player):
   - `ActivityRuntime` — lifecycle management
   - `ActivityRegistry` — manifest of available activities
   - `Renderer` — Canvas/WebGL abstraction
   - `InputMapper` — unified input handling
   - `CalibrationEngine` — visual calibration (IPD, distance, anaglyph)

### Eliminated Artifacts

- `games/unity-project/` — no longer needed
- `games/shared/Plugins/WebGL/bridge.jslib` — redundant
- `games/shared/Scripts/Bridge/WebGLBridge.cs` — redundant
- `games/UNITY_SETUP.md` — obsolete

### New Artifacts

- `packages/activity-runtime/` — shared activity contract
- `apps/activity-player/src/runtime/` — runtime implementation
- `apps/activity-player/src/activities/` — Canvas activity implementations

## Validation

Gate D acceptance criteria updated:
- [x] Canvas-based Heterophoria test functional
- [ ] Activity Runtime contract defined and enforced
- [ ] All activities validate settings/results against JSON Schema
- [ ] CalibrationEngine integrated before any dichoptic activity

## Related ADRs

- ADR-002: Superseded for activity rendering
- ADR-003: Activity schemas still apply
- ADR-007: Quality gates updated for Canvas testing
