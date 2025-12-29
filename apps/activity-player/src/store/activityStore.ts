/**
 * BYNOCS Clone - Activity Store
 * Global state management for activity sessions using Zustand
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export interface ActivityConfig {
    id: string;
    name: string;
    type: 'diagnostic' | 'therapy';
    category: string;
    settingsSchema: {
        fields: Array<{
            key: string;
            type: string;
            label: string;
            default?: unknown;
            min?: number;
            max?: number;
            options?: Array<{ value: string | number; label: string }>;
            unit?: string;
            showInSettings?: boolean;
        }>;
    };
    defaultSettings: Record<string, unknown>;
}

interface InitializeParams {
    activityId: string;
    patientId?: string;
    sessionId?: string;
    runId?: string;
    token?: string;
    locale: string;
}

interface ActivityState {
    // Session info
    activityId: string | null;
    patientId: string | null;
    sessionId: string | null;
    runId: string | null;
    token: string | null;
    locale: string;

    // Activity config (loaded from API)
    activityConfig: ActivityConfig | null;

    // Runtime state
    settings: Record<string, unknown>;
    result: Record<string, unknown> | null;
    startTime: Date | null;
    endTime: Date | null;

    // Actions
    initialize: (params: InitializeParams) => Promise<void>;
    setSettings: (settings: Record<string, unknown>) => void;
    setResult: (result: Record<string, unknown>) => void;
    reset: () => void;
}

// Activity configurations (in real app, loaded from API)
const ACTIVITY_CONFIGS: Record<string, ActivityConfig> = {
    heterophoria: {
        id: 'heterophoria',
        name: 'Heterophoria / Tropia',
        type: 'diagnostic',
        category: 'binocular',
        settingsSchema: {
            fields: [
                {
                    key: 'testDistance',
                    type: 'select',
                    label: 'Test Distance',
                    options: [
                        { value: 'near', label: 'Near (40cm)' },
                        { value: 'distance', label: 'Distance (3m)' },
                    ],
                    default: 'near',
                    showInSettings: true,
                },
                {
                    key: 'optotypeSize',
                    type: 'slider',
                    label: 'Optotype Size',
                    min: 0.0,
                    max: 1.0,
                    step: 0.1,
                    unit: 'logMAR',
                    default: 0.3,
                    showInSettings: true,
                },
            ],
        },
        defaultSettings: {
            testDistance: 'near',
            optotypeSize: 0.3,
        },
    },
    'vergence-divergence': {
        id: 'vergence-divergence',
        name: 'Fusional Vergence - Divergence',
        type: 'diagnostic',
        category: 'vergence',
        settingsSchema: {
            fields: [
                {
                    key: 'startPrism',
                    type: 'number',
                    label: 'Starting Prism',
                    min: 0,
                    max: 30,
                    unit: 'Δ',
                    default: 0,
                    showInSettings: true,
                },
                {
                    key: 'stepSize',
                    type: 'select',
                    label: 'Step Size',
                    options: [
                        { value: 1, label: '1Δ' },
                        { value: 2, label: '2Δ' },
                    ],
                    default: 1,
                    showInSettings: true,
                },
            ],
        },
        defaultSettings: {
            startPrism: 0,
            stepSize: 1,
        },
    },
    'dichoptic-game': {
        id: 'dichoptic-game',
        name: 'Dichoptic Game',
        type: 'therapy',
        category: 'dichoptic',
        settingsSchema: {
            fields: [
                {
                    key: 'level',
                    type: 'number',
                    label: 'Starting Level',
                    min: 1,
                    max: 100,
                    default: 1,
                    showInSettings: true,
                },
                {
                    key: 'contrastBalance',
                    type: 'slider',
                    label: 'Contrast Balance',
                    min: 0,
                    max: 100,
                    step: 5,
                    unit: '%',
                    default: 50,
                    showInSettings: true,
                },
                {
                    key: 'duration',
                    type: 'select',
                    label: 'Session Duration',
                    options: [
                        { value: 5, label: '5 minutes' },
                        { value: 10, label: '10 minutes' },
                        { value: 15, label: '15 minutes' },
                    ],
                    default: 10,
                    showInSettings: true,
                },
            ],
        },
        defaultSettings: {
            level: 1,
            contrastBalance: 50,
            duration: 10,
        },
    },
};

export const useActivityStore = create<ActivityState>()(
    devtools(
        (set, get) => ({
            // Initial state
            activityId: null,
            patientId: null,
            sessionId: null,
            runId: null,
            token: null,
            locale: 'en-US',
            activityConfig: null,
            settings: {},
            result: null,
            startTime: null,
            endTime: null,

            // Actions
            initialize: async (params) => {
                // Load activity config
                const config = ACTIVITY_CONFIGS[params.activityId];

                if (!config) {
                    throw new Error(`Unknown activity: ${params.activityId}`);
                }

                set({
                    activityId: params.activityId,
                    patientId: params.patientId || null,
                    sessionId: params.sessionId || null,
                    runId: params.runId || null,
                    token: params.token || null,
                    locale: params.locale,
                    activityConfig: config,
                    settings: { ...config.defaultSettings },
                    result: null,
                    startTime: new Date(),
                    endTime: null,
                });
            },

            setSettings: (settings) => {
                set({ settings });
            },

            setResult: (result) => {
                set({
                    result,
                    endTime: new Date(),
                });
            },

            reset: () => {
                set({
                    activityId: null,
                    patientId: null,
                    sessionId: null,
                    runId: null,
                    token: null,
                    locale: 'en-US',
                    activityConfig: null,
                    settings: {},
                    result: null,
                    startTime: null,
                    endTime: null,
                });
            },
        }),
        { name: 'activity-store' },
    ),
);
