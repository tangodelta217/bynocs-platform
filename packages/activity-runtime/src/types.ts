/**
 * BYNOCS Clone - Activity Runtime Types
 * Standardized contract for all Canvas activities
 */

// ============================================================
// LIFECYCLE EVENTS
// ============================================================

export type ActivityEventType =
    | 'READY'      // Activity loaded and ready to receive settings
    | 'STARTED'    // Activity has started running
    | 'PROGRESS'   // Progress update (0-100)
    | 'PAUSED'     // Activity paused
    | 'RESUMED'    // Activity resumed
    | 'COMPLETED'  // Activity finished with results
    | 'ERROR'      // Error occurred
    | 'ABORTED';   // User/system aborted

export interface ActivityEvent<T = unknown> {
    type: ActivityEventType;
    timestamp: number;
    payload?: T;
}

// ============================================================
// ACTIVITY STATE
// ============================================================

export type ActivityState =
    | 'uninitialized'
    | 'ready'
    | 'running'
    | 'paused'
    | 'completed'
    | 'error'
    | 'aborted';

// ============================================================
// CALIBRATION
// ============================================================

export interface CalibrationProfile {
    /** Viewing distance in centimeters */
    viewingDistanceCm: number;

    /** Interpupillary distance in millimeters */
    ipdMm: number;

    /** Device pixel ratio */
    devicePixelRatio: number;

    /** Pixels per degree of visual angle (derived) */
    pxPerDegree: number;

    /** Anaglyph mode */
    anaglyphMode: 'none' | 'red-cyan' | 'red-blue' | 'red-green';

    /** Left eye brightness (0-1) */
    eyeBrightnessLeft: number;

    /** Right eye brightness (0-1) */
    eyeBrightnessRight: number;

    /** Left eye contrast (0-1) */
    eyeContrastLeft: number;

    /** Right eye contrast (0-1) */
    eyeContrastRight: number;
}

export const DEFAULT_CALIBRATION: CalibrationProfile = {
    viewingDistanceCm: 60,
    ipdMm: 63,
    devicePixelRatio: window.devicePixelRatio || 1,
    pxPerDegree: 40, // Will be calculated
    anaglyphMode: 'none',
    eyeBrightnessLeft: 1,
    eyeBrightnessRight: 1,
    eyeContrastLeft: 1,
    eyeContrastRight: 1,
};

// ============================================================
// ACTIVITY CONTEXT (passed to activities)
// ============================================================

export interface ActivityContext {
    /** Unique session reference */
    sessionId: string;

    /** Activity identifier */
    activityId: string;

    /** Patient ID */
    patientId: string;

    /** Activity-specific settings (validated against schema) */
    settings: Record<string, unknown>;

    /** Calibration profile */
    calibration: CalibrationProfile;

    /** Deterministic RNG (seeded) */
    random: () => number;

    /** Seed used for RNG */
    seed: number;

    /** Current timestamp getter (for timing) */
    now: () => number;

    /** Emit event to host */
    emit: (event: ActivityEvent) => void;
}

// ============================================================
// ACTIVITY MODULE INTERFACE
// ============================================================

export interface ActivityModule {
    /** Unique activity identifier */
    id: string;

    /** Human-readable name */
    name: string;

    /** Activity type */
    type: 'diagnostic' | 'therapy';

    /** JSON Schema ID for settings validation */
    settingsSchemaId: string;

    /** JSON Schema ID for results validation */
    resultsSchemaId: string;

    /** Required input keys */
    inputKeys: string[];

    /** Lifecycle methods */
    lifecycle: ActivityLifecycle;
}

export interface ActivityLifecycle {
    /** Initialize with context - prepare resources */
    init(ctx: ActivityContext): Promise<void>;

    /** Start the activity */
    start(): void;

    /** Pause the activity (optional) */
    pause?(): void;

    /** Resume from pause (optional) */
    resume?(): void;

    /** Abort the activity */
    abort(): void;

    /** Cleanup resources */
    destroy(): void;

    /** Called every frame (optional) */
    update?(deltaMs: number): void;

    /** Render to canvas */
    render(ctx: CanvasRenderingContext2D): void;

    /** Handle normalized input action */
    onInput?(action: InputAction): void;
}

// ============================================================
// INPUT MAPPING
// ============================================================

export type InputActionType =
    | 'MOVE_UP'
    | 'MOVE_DOWN'
    | 'MOVE_LEFT'
    | 'MOVE_RIGHT'
    | 'ROTATE_LEFT'
    | 'ROTATE_RIGHT'
    | 'CONFIRM'
    | 'CANCEL'
    | 'NEXT'
    | 'PREV'
    | 'TOGGLE_DETAILS'
    | 'CUSTOM';

export interface InputAction {
    type: InputActionType;
    timestamp: number;
    value?: number; // For analog inputs
    customKey?: string; // For CUSTOM type
}

export interface InputBinding {
    key: string; // KeyboardEvent.code
    action: InputActionType;
    customKey?: string;
}

// Default bindings (can be overridden per activity)
export const DEFAULT_INPUT_BINDINGS: InputBinding[] = [
    { key: 'ArrowUp', action: 'MOVE_UP' },
    { key: 'ArrowDown', action: 'MOVE_DOWN' },
    { key: 'ArrowLeft', action: 'MOVE_LEFT' },
    { key: 'ArrowRight', action: 'MOVE_RIGHT' },
    { key: 'Comma', action: 'ROTATE_LEFT' },  // <
    { key: 'Period', action: 'ROTATE_RIGHT' }, // >
    { key: 'Enter', action: 'CONFIRM' },
    { key: 'Escape', action: 'CANCEL' },
    { key: 'Space', action: 'NEXT' },
    { key: 'Backspace', action: 'PREV' },
    { key: 'KeyD', action: 'TOGGLE_DETAILS' },
];

// ============================================================
// ACTIVITY RESULTS (base)
// ============================================================

export interface ActivityResultsBase {
    activityId: string;
    sessionId: string;
    seed: number;
    duration: number;
    completedAt: string;
    score?: number;
}

// ============================================================
// ACTIVITY REGISTRY ENTRY
// ============================================================

export interface ActivityRegistryEntry {
    id: string;
    name: string;
    type: 'diagnostic' | 'therapy';
    description: string;
    category: string;
    inputKeys: string[];
    settingsSchemaId: string;
    resultsSchemaId: string;

    /** Factory function to create the activity */
    factory: () => ActivityLifecycle;
}
