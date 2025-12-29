/**
 * BYNOCS Clone - Calibration Engine
 * Handles visual calibration for dichoptic activities
 */

import { CalibrationProfile, DEFAULT_CALIBRATION } from './types';

/**
 * Calculate pixels per degree of visual angle
 * 
 * Formula: pxPerDegree = (viewingDistanceCm / 2.54) * dpi * tan(1°)
 * Simplified: pxPerDegree ≈ viewingDistanceCm * 0.69 * dpi / 2.54
 */
export function calculatePxPerDegree(
    viewingDistanceCm: number,
    screenWidthPx: number,
    screenWidthCm: number,
): number {
    const dpi = screenWidthPx / (screenWidthCm / 2.54);
    const pxPerDegree = (viewingDistanceCm / 2.54) * dpi * Math.tan(Math.PI / 180);
    return pxPerDegree;
}

/**
 * Convert degrees of visual angle to pixels
 */
export function degreesToPx(degrees: number, pxPerDegree: number): number {
    return degrees * pxPerDegree;
}

/**
 * Convert pixels to degrees of visual angle
 */
export function pxToDegrees(px: number, pxPerDegree: number): number {
    return px / pxPerDegree;
}

/**
 * Convert prism diopters to degrees
 * 1 prism diopter ≈ 0.57 degrees
 */
export function prismDioptersToDegrees(prismDiopters: number): number {
    return prismDiopters * 0.5729577951;
}

/**
 * Convert arcminutes to degrees
 */
export function arcminutesToDegrees(arcmin: number): number {
    return arcmin / 60;
}

/**
 * Convert arcseconds to degrees
 */
export function arcsecondsToDegrees(arcsec: number): number {
    return arcsec / 3600;
}

/**
 * Calibration Engine class
 */
export class CalibrationEngine {
    private profile: CalibrationProfile;
    private canvas: HTMLCanvasElement | null = null;

    constructor(profile: Partial<CalibrationProfile> = {}) {
        this.profile = { ...DEFAULT_CALIBRATION, ...profile };
        this.recalculate();
    }

    /**
     * Update calibration profile
     */
    update(changes: Partial<CalibrationProfile>): void {
        Object.assign(this.profile, changes);
        this.recalculate();
    }

    /**
     * Recalculate derived values
     */
    private recalculate(): void {
        // Estimate screen width from window (rough approximation)
        const screenWidthPx = window.screen.width * this.profile.devicePixelRatio;
        const estimatedScreenWidthCm = 50; // Default assumption, should be calibrated

        this.profile.pxPerDegree = calculatePxPerDegree(
            this.profile.viewingDistanceCm,
            screenWidthPx,
            estimatedScreenWidthCm,
        );
    }

    /**
     * Get current calibration profile
     */
    getProfile(): CalibrationProfile {
        return { ...this.profile };
    }

    /**
     * Convert degrees to pixels using current calibration
     */
    degToPx(degrees: number): number {
        return degreesToPx(degrees, this.profile.pxPerDegree);
    }

    /**
     * Convert pixels to degrees using current calibration
     */
    pxToDeg(px: number): number {
        return pxToDegrees(px, this.profile.pxPerDegree);
    }

    /**
     * Attach to canvas and setup for rendering
     */
    attachCanvas(canvas: HTMLCanvasElement): void {
        this.canvas = canvas;
        this.normalizeCanvas();
    }

    /**
     * Normalize canvas size for consistent rendering
     */
    normalizeCanvas(
        mode: 'fullscreen' | 'letterbox' | 'contain' = 'contain',
        targetAspect: number = 16 / 9,
    ): { width: number; height: number; scale: number } {
        if (!this.canvas) {
            return { width: 0, height: 0, scale: 1 };
        }

        const dpr = this.profile.devicePixelRatio;
        const parent = this.canvas.parentElement;

        if (!parent) {
            return { width: this.canvas.width, height: this.canvas.height, scale: 1 };
        }

        const parentWidth = parent.clientWidth;
        const parentHeight = parent.clientHeight;
        const parentAspect = parentWidth / parentHeight;

        let width: number;
        let height: number;

        if (mode === 'fullscreen') {
            width = parentWidth;
            height = parentHeight;
        } else if (mode === 'letterbox' || mode === 'contain') {
            if (parentAspect > targetAspect) {
                // Parent is wider - letterbox sides
                height = parentHeight;
                width = height * targetAspect;
            } else {
                // Parent is taller - letterbox top/bottom
                width = parentWidth;
                height = width / targetAspect;
            }
        } else {
            width = parentWidth;
            height = parentHeight;
        }

        // Apply device pixel ratio for crisp rendering
        this.canvas.width = width * dpr;
        this.canvas.height = height * dpr;
        this.canvas.style.width = `${width}px`;
        this.canvas.style.height = `${height}px`;

        // Scale context
        const ctx = this.canvas.getContext('2d');
        if (ctx) {
            ctx.scale(dpr, dpr);
        }

        return { width, height, scale: dpr };
    }

    /**
     * Apply anaglyph filter to canvas context
     */
    applyAnaglyphFilter(
        ctx: CanvasRenderingContext2D,
        eye: 'left' | 'right',
    ): void {
        if (this.profile.anaglyphMode === 'none') {
            return;
        }

        const brightness = eye === 'left'
            ? this.profile.eyeBrightnessLeft
            : this.profile.eyeBrightnessRight;
        const contrast = eye === 'left'
            ? this.profile.eyeContrastLeft
            : this.profile.eyeContrastRight;

        // Apply brightness and contrast
        ctx.filter = `brightness(${brightness}) contrast(${contrast})`;

        // Color filter based on mode and eye
        if (this.profile.anaglyphMode === 'red-cyan') {
            if (eye === 'left') {
                ctx.globalCompositeOperation = 'multiply';
                ctx.fillStyle = 'rgb(255, 0, 0)';
            } else {
                ctx.globalCompositeOperation = 'multiply';
                ctx.fillStyle = 'rgb(0, 255, 255)';
            }
        } else if (this.profile.anaglyphMode === 'red-blue') {
            if (eye === 'left') {
                ctx.globalCompositeOperation = 'multiply';
                ctx.fillStyle = 'rgb(255, 0, 0)';
            } else {
                ctx.globalCompositeOperation = 'multiply';
                ctx.fillStyle = 'rgb(0, 0, 255)';
            }
        }
    }

    /**
     * Reset context filters
     */
    resetFilters(ctx: CanvasRenderingContext2D): void {
        ctx.filter = 'none';
        ctx.globalCompositeOperation = 'source-over';
    }
}

export default CalibrationEngine;
