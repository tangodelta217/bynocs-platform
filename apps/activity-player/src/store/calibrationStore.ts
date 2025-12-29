/**
 * BYNOCS Clone - Calibration Store
 * Manages calibration data for Activity Player
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CalibrationData {
    pixelsPerCm: number;
    vaNotation: '6/6' | '20/20';
    leftEye: {
        color: string;
        intensity: number;
    };
    rightEye: {
        color: string;
        intensity: number;
    };
}

interface CalibrationState {
    calibration: CalibrationData | null;
    isLoaded: boolean;

    loadCalibration: () => Promise<void>;
    setCalibration: (data: CalibrationData) => void;
    pxToCm: (px: number) => number;
    cmToPx: (cm: number) => number;
    logMARToPixels: (logMAR: number, viewingDistanceCm: number) => number;
}

const DEFAULT_CALIBRATION: CalibrationData = {
    pixelsPerCm: 38.4, // 96 DPI
    vaNotation: '6/6',
    leftEye: { color: '#e74c3c', intensity: 200 },
    rightEye: { color: '#00b7eb', intensity: 200 },
};

export const useCalibrationStore = create<CalibrationState>()(
    persist(
        (set, get) => ({
            calibration: null,
            isLoaded: false,

            loadCalibration: async () => {
                // Try to load from URL params first (passed from portal)
                const urlParams = new URLSearchParams(window.location.search);
                const calibrationParam = urlParams.get('calibration');

                if (calibrationParam) {
                    try {
                        const data = JSON.parse(atob(calibrationParam));
                        set({ calibration: data, isLoaded: true });
                        return;
                    } catch {
                        console.warn('Failed to parse calibration from URL');
                    }
                }

                // Fall back to stored calibration or default
                const stored = get().calibration;
                if (stored) {
                    set({ isLoaded: true });
                } else {
                    set({ calibration: DEFAULT_CALIBRATION, isLoaded: true });
                }
            },

            setCalibration: (data) => {
                set({ calibration: data, isLoaded: true });
            },

            pxToCm: (px) => {
                const cal = get().calibration ?? DEFAULT_CALIBRATION;
                return px / cal.pixelsPerCm;
            },

            cmToPx: (cm) => {
                const cal = get().calibration ?? DEFAULT_CALIBRATION;
                return cm * cal.pixelsPerCm;
            },

            logMARToPixels: (logMAR, viewingDistanceCm) => {
                const cal = get().calibration ?? DEFAULT_CALIBRATION;

                // logMAR to arc minutes: 5 * 10^logMAR
                const arcMinutes = 5 * Math.pow(10, logMAR);
                const degrees = arcMinutes / 60;

                // Size in cm at viewing distance
                const sizeInCm = 2 * viewingDistanceCm * Math.tan((degrees * Math.PI) / 360);

                return sizeInCm * cal.pixelsPerCm;
            },
        }),
        {
            name: 'bynocs-calibration',
        },
    ),
);
