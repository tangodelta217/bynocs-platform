/**
 * BYNOCS Portal - Calibration Profile Model
 */

export type AnaglyphMode = 'none' | 'red-cyan' | 'red-blue' | 'red-green';

export interface CalibrationProfile {
    id: string;
    orgId: string;
    patientId: string;
    name: string;
    viewingDistanceCm: number;
    ipdMm: number;
    screenWidthCm: number;
    anaglyphMode: AnaglyphMode;
    eyeBrightnessLeft: number;
    eyeBrightnessRight: number;
    eyeContrastLeft: number;
    eyeContrastRight: number;
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateCalibrationDto {
    patientId: string;
    name?: string;
    viewingDistanceCm?: number;
    ipdMm?: number;
    screenWidthCm?: number;
    anaglyphMode?: AnaglyphMode;
    eyeBrightnessLeft?: number;
    eyeBrightnessRight?: number;
    eyeContrastLeft?: number;
    eyeContrastRight?: number;
    isDefault?: boolean;
}
