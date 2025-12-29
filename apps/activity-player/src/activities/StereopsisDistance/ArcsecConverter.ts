/**
 * BYNOCS - Arcsec Converter
 * Convert between arcsec and pixels with proper trigonometry
 */

import { CalibrationData } from './types';

export class ArcsecConverter {
    private pxPerMm: number;
    private viewingDistanceMm: number;

    constructor(calibration: CalibrationData) {
        this.pxPerMm = calibration.pxPerCm / 10;
        this.viewingDistanceMm = calibration.viewingDistanceCm * 10;
    }

    /**
     * Convert arcseconds to radians
     */
    arcsecToRadians(arcsec: number): number {
        return arcsec * (Math.PI / 648000);
    }

    /**
     * Convert radians to arcseconds
     */
    radiansToArcsec(radians: number): number {
        return radians * (648000 / Math.PI);
    }

    /**
     * Convert arcseconds to millimeters at viewing distance
     */
    arcsecToMm(arcsec: number): number {
        const radians = this.arcsecToRadians(arcsec);
        return this.viewingDistanceMm * Math.tan(radians);
    }

    /**
     * Convert millimeters to arcseconds at viewing distance
     */
    mmToArcsec(mm: number): number {
        const radians = Math.atan(mm / this.viewingDistanceMm);
        return this.radiansToArcsec(radians);
    }

    /**
     * Convert arcseconds to pixels (the main function)
     * Returns integer pixels and effective arcsec after quantization
     */
    arcsecToPx(arcsec: number): { px: number; effectiveArcsec: number } {
        const mm = this.arcsecToMm(arcsec);
        const pxFloat = mm * this.pxPerMm;
        const pxInt = Math.round(pxFloat);

        // Calculate effective arcsec after pixel quantization
        const effectiveMm = pxInt / this.pxPerMm;
        const effectiveArcsec = this.mmToArcsec(effectiveMm);

        return { px: pxInt, effectiveArcsec };
    }

    /**
     * Convert pixels to arcseconds
     */
    pxToArcsec(px: number): number {
        const mm = px / this.pxPerMm;
        return this.mmToArcsec(mm);
    }

    /**
     * Convert log10(arcsec) to arcsec
     */
    logToArcsec(logArcsec: number): number {
        return Math.pow(10, logArcsec);
    }

    /**
     * Convert arcsec to log10(arcsec)
     */
    arcsecToLog(arcsec: number): number {
        return Math.log10(arcsec);
    }

    /**
     * Get the minimum resolvable disparity in arcsec (1 pixel)
     */
    getMinResolvableArcsec(): number {
        return this.pxToArcsec(1);
    }

    /**
     * Get viewing distance in cm
     */
    getViewingDistanceCm(): number {
        return this.viewingDistanceMm / 10;
    }

    /**
     * Create from pxPerCm and viewingDistanceCm directly
     */
    static fromRawValues(pxPerCm: number, viewingDistanceCm: number): ArcsecConverter {
        const calibration: CalibrationData = {
            pxPerCm,
            pxPerMm: pxPerCm / 10,
            viewingDistanceCm,
            viewingDistanceMm: viewingDistanceCm * 10,
            leftEyeColor: '#0000FF',
            rightEyeColor: '#FF0000',
            leftEyeBrightness: 255,
            rightEyeBrightness: 255,
            calibratedAt: new Date().toISOString(),
        };
        return new ArcsecConverter(calibration);
    }
}
