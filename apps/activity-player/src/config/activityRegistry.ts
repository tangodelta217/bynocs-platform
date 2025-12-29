/**
 * BYNOCS Clone - Activity Registry
 * Central registry of all available diagnostic and therapy activities
 */

import type { SettingsSchema } from '../components/SettingsScreen';

export interface ActivityDefinition {
    id: string;
    name: string;
    type: 'diagnostic' | 'therapy';
    category: string;
    package?: 'lite' | 'comprehensive' | 'both';
    licenseCost: number;
    settingsSchema: SettingsSchema;
    defaultSettings: Record<string, unknown>;
    unityBuildPath?: string;
    helpUrl?: string;
    beta?: boolean;
}

export const DIAGNOSTIC_ACTIVITIES: ActivityDefinition[] = [
    // BYNOCS Lite (4 tests)
    {
        id: 'heterophoria',
        name: 'Heterophoria / Tropia',
        type: 'diagnostic',
        category: 'binocular',
        package: 'both',
        licenseCost: 0, // Included in package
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
                    label: 'Optotype Size (logMAR)',
                    min: 0.0,
                    max: 1.0,
                    step: 0.1,
                    unit: 'logMAR',
                    default: 0.3,
                    showInSettings: true,
                },
            ],
        },
        defaultSettings: { testDistance: 'near', optotypeSize: 0.3 },
        unityBuildPath: '/unity-builds/heterophoria',
    },
    {
        id: 'accommodation',
        name: 'Accommodation Functions',
        type: 'diagnostic',
        category: 'accommodation',
        package: 'both',
        licenseCost: 0,
        settingsSchema: {
            fields: [
                {
                    key: 'amplitude',
                    type: 'checkbox',
                    label: 'Test Amplitude',
                    default: true,
                    showInSettings: true,
                },
                {
                    key: 'facility',
                    type: 'checkbox',
                    label: 'Test Facility',
                    default: true,
                    showInSettings: true,
                },
            ],
        },
        defaultSettings: { amplitude: true, facility: true },
        unityBuildPath: '/unity-builds/accommodation',
    },
    {
        id: 'vergence-divergence',
        name: 'Fusional Vergence - Divergence',
        type: 'diagnostic',
        category: 'vergence',
        package: 'both',
        licenseCost: 0,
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
        defaultSettings: { startPrism: 0, stepSize: 1 },
        unityBuildPath: '/unity-builds/vergence',
    },
    {
        id: 'vergence-convergence',
        name: 'Fusional Vergence - Convergence',
        type: 'diagnostic',
        category: 'vergence',
        package: 'both',
        licenseCost: 0,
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
        defaultSettings: { startPrism: 0, stepSize: 1 },
        unityBuildPath: '/unity-builds/vergence',
    },

    // BYNOCS Comprehensive (additional 10 tests)
    {
        id: 'w4dt',
        name: 'Worth 4 Dot Test (W4DT)',
        type: 'diagnostic',
        category: 'binocular',
        package: 'comprehensive',
        licenseCost: 0,
        settingsSchema: {
            fields: [
                {
                    key: 'testDistance',
                    type: 'select',
                    label: 'Test Distance',
                    options: [
                        { value: 'near', label: 'Near' },
                        { value: 'distance', label: 'Distance' },
                    ],
                    default: 'near',
                    showInSettings: true,
                },
            ],
        },
        defaultSettings: { testDistance: 'near' },
        unityBuildPath: '/unity-builds/w4dt',
    },
    {
        id: 'colour-vision',
        name: 'Colour Vision',
        type: 'diagnostic',
        category: 'visual-functions',
        package: 'comprehensive',
        licenseCost: 0,
        settingsSchema: { fields: [] },
        defaultSettings: {},
        unityBuildPath: '/unity-builds/colour-vision',
    },
    {
        id: 'stereopsis-near',
        name: 'Near Stereopsis',
        type: 'diagnostic',
        category: 'stereopsis',
        package: 'comprehensive',
        licenseCost: 0,
        settingsSchema: { fields: [] },
        defaultSettings: {},
        unityBuildPath: '/unity-builds/stereopsis',
    },
    {
        id: 'stereopsis-distance',
        name: 'Distance Stereopsis',
        type: 'diagnostic',
        category: 'stereopsis',
        package: 'comprehensive',
        licenseCost: 0,
        settingsSchema: { fields: [] },
        defaultSettings: {},
        unityBuildPath: '/unity-builds/stereopsis',
    },
    {
        id: 'visual-functions',
        name: 'Visual Functions',
        type: 'diagnostic',
        category: 'visual-functions',
        package: 'comprehensive',
        licenseCost: 0,
        settingsSchema: { fields: [] },
        defaultSettings: {},
        unityBuildPath: '/unity-builds/visual-functions',
    },
    {
        id: 'eye-movements-saccades',
        name: 'Eye Movements - Saccades',
        type: 'diagnostic',
        category: 'eye-movements',
        package: 'comprehensive',
        licenseCost: 0,
        settingsSchema: { fields: [] },
        defaultSettings: {},
        unityBuildPath: '/unity-builds/eye-movements',
    },
    {
        id: 'eye-movements-pursuits',
        name: 'Eye Movements - Pursuits',
        type: 'diagnostic',
        category: 'eye-movements',
        package: 'comprehensive',
        licenseCost: 0,
        settingsSchema: { fields: [] },
        defaultSettings: {},
        unityBuildPath: '/unity-builds/eye-movements',
    },
    {
        id: 'visual-memory',
        name: 'Visual Memory',
        type: 'diagnostic',
        category: 'cognitive',
        package: 'comprehensive',
        licenseCost: 0,
        settingsSchema: { fields: [] },
        defaultSettings: {},
        unityBuildPath: '/unity-builds/visual-memory',
    },
    {
        id: 'aniseikonia',
        name: 'Aniseikonia',
        type: 'diagnostic',
        category: 'binocular',
        package: 'comprehensive',
        licenseCost: 0,
        beta: true,
        settingsSchema: { fields: [] },
        defaultSettings: {},
        unityBuildPath: '/unity-builds/aniseikonia',
    },
    {
        id: 'eom-function',
        name: 'EOM Function',
        type: 'diagnostic',
        category: 'eye-movements',
        package: 'comprehensive',
        licenseCost: 0,
        beta: true,
        settingsSchema: { fields: [] },
        defaultSettings: {},
        unityBuildPath: '/unity-builds/eom',
    },
];

export const THERAPY_ACTIVITIES: ActivityDefinition[] = [
    {
        id: 'dichoptic-game-1',
        name: 'Dichoptic Breakout',
        type: 'therapy',
        category: 'dichoptic',
        licenseCost: 0, // Per session, not per activity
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
                    label: 'Contrast Balance (%)',
                    min: 0,
                    max: 100,
                    step: 5,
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
        defaultSettings: { level: 1, contrastBalance: 50, duration: 10 },
        unityBuildPath: '/unity-builds/dichoptic-breakout',
    },
    {
        id: 'dichoptic-game-2',
        name: 'Dichoptic Tetris',
        type: 'therapy',
        category: 'dichoptic',
        licenseCost: 0,
        settingsSchema: {
            fields: [
                {
                    key: 'level',
                    type: 'number',
                    label: 'Starting Level',
                    min: 1,
                    max: 50,
                    default: 1,
                    showInSettings: true,
                },
                {
                    key: 'contrastBalance',
                    type: 'slider',
                    label: 'Contrast Balance (%)',
                    min: 0,
                    max: 100,
                    step: 5,
                    default: 50,
                    showInSettings: true,
                },
            ],
        },
        defaultSettings: { level: 1, contrastBalance: 50 },
        unityBuildPath: '/unity-builds/dichoptic-tetris',
    },
];

export const ALL_ACTIVITIES = [...DIAGNOSTIC_ACTIVITIES, ...THERAPY_ACTIVITIES];

export function getActivityById(id: string): ActivityDefinition | undefined {
    return ALL_ACTIVITIES.find((a) => a.id === id);
}

export function getActivitiesByPackage(packageId: 'lite' | 'comprehensive'): ActivityDefinition[] {
    if (packageId === 'lite') {
        return DIAGNOSTIC_ACTIVITIES.filter((a) => a.package === 'both' || a.package === 'lite');
    }
    return DIAGNOSTIC_ACTIVITIES;
}

export function getActivitiesByCategory(category: string): ActivityDefinition[] {
    return ALL_ACTIVITIES.filter((a) => a.category === category);
}
