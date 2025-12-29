/**
 * BYNOCS Clone - Reference Ranges
 * Clinical reference values for diagnostic test interpretations
 */

export interface ReferenceRange {
    activityId: string;
    parameter: string;
    normalRange: {
        min?: number;
        max?: number;
        values?: string[];
    };
    unit?: string;
    displayText: string;
    interpretation: (value: unknown) => InterpretationResult;
}

export interface InterpretationResult {
    withinNormal: boolean;
    text: string;
    severity?: 'normal' | 'mild' | 'moderate' | 'severe';
}

export const REFERENCE_RANGES: ReferenceRange[] = [
    // Heterophoria
    {
        activityId: 'heterophoria',
        parameter: 'horizontalDeviation',
        normalRange: { min: -2, max: 2 },
        unit: 'Δ',
        displayText: '0 ± 2Δ (Orthophoria)',
        interpretation: (value: unknown) => {
            const v = value as number;
            if (Math.abs(v) <= 2) {
                return { withinNormal: true, text: 'Orthophoria', severity: 'normal' };
            } else if (v < -2) {
                const severity = Math.abs(v) > 10 ? 'severe' : Math.abs(v) > 5 ? 'moderate' : 'mild';
                return { withinNormal: false, text: `Esophoria (${Math.abs(v)}Δ)`, severity };
            } else {
                const severity = v > 10 ? 'severe' : v > 5 ? 'moderate' : 'mild';
                return { withinNormal: false, text: `Exophoria (${v}Δ)`, severity };
            }
        },
    },
    {
        activityId: 'heterophoria',
        parameter: 'verticalDeviation',
        normalRange: { min: -1, max: 1 },
        unit: 'Δ',
        displayText: '0 ± 1Δ',
        interpretation: (value: unknown) => {
            const v = value as number;
            if (Math.abs(v) <= 1) {
                return { withinNormal: true, text: 'No vertical deviation', severity: 'normal' };
            } else if (v > 0) {
                return { withinNormal: false, text: `Right hyperphoria (${v}Δ)`, severity: 'mild' };
            } else {
                return { withinNormal: false, text: `Left hyperphoria (${Math.abs(v)}Δ)`, severity: 'mild' };
            }
        },
    },

    // Vergence - Divergence
    {
        activityId: 'vergence-divergence',
        parameter: 'breakPoint',
        normalRange: { min: 8, max: 20 },
        unit: 'Δ',
        displayText: '8-20Δ (Break)',
        interpretation: (value: unknown) => {
            const v = value as number;
            if (v >= 8 && v <= 20) {
                return { withinNormal: true, text: `Normal divergence break (${v}Δ)`, severity: 'normal' };
            } else if (v < 8) {
                return { withinNormal: false, text: `Reduced divergence break (${v}Δ)`, severity: 'moderate' };
            } else {
                return { withinNormal: true, text: `High divergence break (${v}Δ)`, severity: 'normal' };
            }
        },
    },
    {
        activityId: 'vergence-divergence',
        parameter: 'recoveryPoint',
        normalRange: { min: 4, max: 14 },
        unit: 'Δ',
        displayText: '4-14Δ (Recovery)',
        interpretation: (value: unknown) => {
            const v = value as number;
            if (v >= 4 && v <= 14) {
                return { withinNormal: true, text: `Normal divergence recovery (${v}Δ)`, severity: 'normal' };
            } else if (v < 4) {
                return { withinNormal: false, text: `Delayed divergence recovery (${v}Δ)`, severity: 'mild' };
            } else {
                return { withinNormal: true, text: `High divergence recovery (${v}Δ)`, severity: 'normal' };
            }
        },
    },

    // Vergence - Convergence
    {
        activityId: 'vergence-convergence',
        parameter: 'breakPoint',
        normalRange: { min: 15, max: 35 },
        unit: 'Δ',
        displayText: '15-35Δ (Break)',
        interpretation: (value: unknown) => {
            const v = value as number;
            if (v >= 15 && v <= 35) {
                return { withinNormal: true, text: `Normal convergence break (${v}Δ)`, severity: 'normal' };
            } else if (v < 15) {
                return { withinNormal: false, text: `Reduced convergence break (${v}Δ)`, severity: 'moderate' };
            } else {
                return { withinNormal: true, text: `High convergence break (${v}Δ)`, severity: 'normal' };
            }
        },
    },
    {
        activityId: 'vergence-convergence',
        parameter: 'recoveryPoint',
        normalRange: { min: 10, max: 25 },
        unit: 'Δ',
        displayText: '10-25Δ (Recovery)',
        interpretation: (value: unknown) => {
            const v = value as number;
            if (v >= 10 && v <= 25) {
                return { withinNormal: true, text: `Normal convergence recovery (${v}Δ)`, severity: 'normal' };
            } else if (v < 10) {
                return { withinNormal: false, text: `Delayed convergence recovery (${v}Δ)`, severity: 'mild' };
            } else {
                return { withinNormal: true, text: `High convergence recovery (${v}Δ)`, severity: 'normal' };
            }
        },
    },

    // Stereopsis
    {
        activityId: 'stereopsis-near',
        parameter: 'stereoacuity',
        normalRange: { min: 20, max: 40 },
        unit: 'arc sec',
        displayText: '20-40 arc sec',
        interpretation: (value: unknown) => {
            const v = value as number;
            if (v <= 40) {
                return { withinNormal: true, text: `Normal stereoacuity (${v}")`, severity: 'normal' };
            } else if (v <= 100) {
                return { withinNormal: false, text: `Reduced stereoacuity (${v}")`, severity: 'mild' };
            } else if (v <= 400) {
                return { withinNormal: false, text: `Poor stereoacuity (${v}")`, severity: 'moderate' };
            } else {
                return { withinNormal: false, text: `Absent/Severely reduced stereoacuity`, severity: 'severe' };
            }
        },
    },

    // Colour Vision
    {
        activityId: 'colour-vision',
        parameter: 'platesCorrect',
        normalRange: { min: 12, max: 14 },
        unit: 'plates',
        displayText: '12-14/14 plates',
        interpretation: (value: unknown) => {
            const v = value as number;
            if (v >= 12) {
                return { withinNormal: true, text: `Normal colour vision (${v}/14)`, severity: 'normal' };
            } else if (v >= 8) {
                return { withinNormal: false, text: `Mild colour vision deficiency (${v}/14)`, severity: 'mild' };
            } else {
                return { withinNormal: false, text: `Significant colour vision deficiency (${v}/14)`, severity: 'moderate' };
            }
        },
    },

    // W4DT
    {
        activityId: 'w4dt',
        parameter: 'response',
        normalRange: { values: ['4 dots'] },
        displayText: '4 dots (fusion)',
        interpretation: (value: unknown) => {
            const v = value as string;
            if (v === '4 dots') {
                return { withinNormal: true, text: 'Normal fusion', severity: 'normal' };
            } else if (v === '5 dots') {
                return { withinNormal: false, text: 'Diplopia', severity: 'moderate' };
            } else if (v === '2 dots' || v === '3 dots') {
                return { withinNormal: false, text: `Suppression (${v})`, severity: 'moderate' };
            } else {
                return { withinNormal: false, text: v, severity: 'mild' };
            }
        },
    },
];

export function getReferenceRange(activityId: string, parameter?: string): ReferenceRange | undefined {
    return REFERENCE_RANGES.find(
        (r) => r.activityId === activityId && (!parameter || r.parameter === parameter),
    );
}

export function interpretResult(
    activityId: string,
    result: Record<string, unknown> | null,
): InterpretationResult {
    if (!result) {
        return { withinNormal: false, text: 'No result data', severity: 'normal' };
    }

    const ranges = REFERENCE_RANGES.filter((r) => r.activityId === activityId);

    if (ranges.length === 0) {
        return { withinNormal: true, text: 'Completed', severity: 'normal' };
    }

    const interpretations: InterpretationResult[] = [];
    let hasAbnormal = false;

    for (const range of ranges) {
        if (result[range.parameter] !== undefined) {
            const interp = range.interpretation(result[range.parameter]);
            interpretations.push(interp);
            if (!interp.withinNormal) hasAbnormal = true;
        }
    }

    if (interpretations.length === 0) {
        return { withinNormal: true, text: 'Completed', severity: 'normal' };
    }

    // Combine interpretations
    const texts = interpretations.map((i) => i.text);
    const severity = interpretations.reduce((worst, i) => {
        const order = { normal: 0, mild: 1, moderate: 2, severe: 3 };
        return order[i.severity || 'normal'] > order[worst] ? (i.severity || 'normal') : worst;
    }, 'normal' as 'normal' | 'mild' | 'moderate' | 'severe');

    return {
        withinNormal: !hasAbnormal,
        text: texts.join('; '),
        severity,
    };
}
