/**
 * BYNOCS - Stereopsis Distance Test Types
 * Clinical-grade type definitions
 */

// ============ Calibration Types ============

export interface CalibrationData {
    pxPerCm: number;
    pxPerMm: number;
    viewingDistanceCm: number;
    viewingDistanceMm: number;
    leftEyeColor: string;
    rightEyeColor: string;
    leftEyeBrightness: number;
    rightEyeBrightness: number;
    calibratedAt: string;
}

// ============ Stimulus Types ============

export interface TargetPosition {
    x: number;
    y: number;
    width: number;
    height: number;
}

export type TargetLocation = 'up' | 'down' | 'left' | 'right';

export interface RDSConfig {
    fieldWidth: number;
    fieldHeight: number;
    dotDensity: number; // 0-1, recommended 0.5
    dotSize: number; // pixels
    dynamicHz: number; // 0 = static, >0 = DRDS refresh rate
}

export interface StimulusFrame {
    leftEye: ImageData;
    rightEye: ImageData;
    composed: ImageData;
    targetLocation: TargetLocation;
    disparityPx: number;
    disparityArcsec: number;
    seed: number;
}

// ============ Trial Types ============

export type TrialPhase = 'fixation' | 'stimulus' | 'response' | 'feedback' | 'iti';

export interface TrialConfig {
    fixationDurationMs: number;
    stimulusDurationMs: number;
    maxResponseTimeMs: number;
    feedbackDurationMs: number;
    itiDurationMs: number;
    showFeedback: boolean;
}

export interface TrialData {
    trialIndex: number;
    timestamp: number;
    targetLocation: TargetLocation;
    disparityArcsecRequested: number;
    disparityArcsecEffective: number;
    disparityPx: number;
    userResponse: TargetLocation | null;
    correct: boolean;
    rtMs: number | null;
    isCatch: boolean;
    seed: number;
    phase: 'practice' | 'test';
}

// ============ Psychophysics Types ============

export interface StaircaseConfig {
    startLevelLog: number; // log10(arcsec), e.g. 2.6 = 400 arcsec
    minLevelLog: number; // e.g. 1.3 = 20 arcsec
    maxLevelLog: number; // e.g. 2.8 = 630 arcsec
    stepLarge: number; // 0.2 log
    stepMedium: number; // 0.1 log
    stepSmall: number; // 0.05 log
    stepReduction1: number; // reversals before reducing to medium
    stepReduction2: number; // reversals before reducing to small
    reversalsToStop: number;
    maxTrials: number;
    catchTrialProportion: number; // e.g. 0.12 = 12%
}

export interface StaircaseState {
    currentLevelLog: number;
    currentStepSize: number;
    reversals: number[];
    correctStreak: number;
    direction: 'up' | 'down' | null;
    trialCount: number;
    catchTrialCount: number;
    finished: boolean;
}

// ============ Quality & Results Types ============

export type QualityFlag =
    | 'NO_CALIBRATION'
    | 'DISTANCE_NOT_CONFIRMED'
    | 'FUSION_FAIL'
    | 'HIGH_CATCH_ACCURACY'
    | 'HIGH_LAPSE_RATE'
    | 'INCONSISTENT'
    | 'LOW_ACCURACY'
    | 'FAST_RESPONSES';

export interface TestResults {
    // Core metrics
    thresholdArcsec: number;
    thresholdLogArcsec: number;
    confidenceIntervalLow: number;
    confidenceIntervalHigh: number;

    // Accuracy
    overallAccuracy: number;
    catchTrialAccuracy: number;

    // Timing
    meanRtMs: number;
    medianRtMs: number;

    // Quality
    qualityFlags: QualityFlag[];
    qualityScore: number; // 0-100

    // Session info
    totalTrials: number;
    catchTrials: number;
    reversals: number;
    durationSeconds: number;

    // Calibration used
    viewingDistanceCm: number;
    pxPerCm: number;

    // Raw data
    trials: TrialData[];
    reversalLevels: number[];
}

// ============ Test Modes ============

export type TestMode = 'screening' | 'threshold' | 'monitoring';

export interface TestConfig {
    mode: TestMode;
    viewingDistanceCm: number;
    staircase: StaircaseConfig;
    trial: TrialConfig;
    rds: RDSConfig;
    practiceTrials: number;
}

// ============ Component State ============

export type TestPhase =
    | 'welcome'
    | 'calibration_check'
    | 'distance_setup'
    | 'fusion_check'
    | 'practice'
    | 'testing'
    | 'results';

export interface TestState {
    phase: TestPhase;
    calibration: CalibrationData | null;
    distanceConfirmed: boolean;
    fusionPassed: boolean;
    currentTrial: TrialData | null;
    trials: TrialData[];
    staircase: StaircaseState;
    startTime: number;
    endTime: number | null;
}

// ============ Default Configurations ============

export const DEFAULT_STAIRCASE_CONFIG: StaircaseConfig = {
    startLevelLog: 2.6, // 400 arcsec
    minLevelLog: 1.3, // 20 arcsec
    maxLevelLog: 2.8, // 630 arcsec
    stepLarge: 0.2,
    stepMedium: 0.1,
    stepSmall: 0.05,
    stepReduction1: 2,
    stepReduction2: 6,
    reversalsToStop: 10,
    maxTrials: 60,
    catchTrialProportion: 0.12,
};

export const DEFAULT_TRIAL_CONFIG: TrialConfig = {
    fixationDurationMs: 500,
    stimulusDurationMs: 2500,
    maxResponseTimeMs: 3000,
    feedbackDurationMs: 300,
    itiDurationMs: 500,
    showFeedback: false,
};

export const DEFAULT_RDS_CONFIG: RDSConfig = {
    fieldWidth: 512,
    fieldHeight: 512,
    dotDensity: 0.5,
    dotSize: 1,
    dynamicHz: 15,
};

export const DEFAULT_TEST_CONFIG: TestConfig = {
    mode: 'threshold',
    viewingDistanceCm: 300,
    staircase: DEFAULT_STAIRCASE_CONFIG,
    trial: DEFAULT_TRIAL_CONFIG,
    rds: DEFAULT_RDS_CONFIG,
    practiceTrials: 4,
};
