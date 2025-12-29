/**
 * BYNOCS - Stereo Stimulus Engine
 * Generates true Random Dot Stereograms (RDS) where target is monocularly invisible
 */

import { RDSConfig, TargetLocation, StimulusFrame, CalibrationData } from './types';
import { ArcsecConverter } from './ArcsecConverter';

// Seeded PRNG for reproducibility
function seededRandom(seed: number): () => number {
    return function () {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        return seed / 0x7fffffff;
    };
}

export class StereoStimulusEngine {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private config: RDSConfig;
    private converter: ArcsecConverter;
    private calibration: CalibrationData;

    // Preallocated buffers for performance
    private leftBuffer: Uint8ClampedArray;
    private rightBuffer: Uint8ClampedArray;
    private composedBuffer: Uint8ClampedArray;

    constructor(
        canvas: HTMLCanvasElement,
        config: RDSConfig,
        calibration: CalibrationData
    ) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d', { willReadFrequently: true })!;
        this.config = config;
        this.calibration = calibration;
        this.converter = new ArcsecConverter(calibration);

        // Preallocate buffers
        const bufferSize = config.fieldWidth * config.fieldHeight * 4;
        this.leftBuffer = new Uint8ClampedArray(bufferSize);
        this.rightBuffer = new Uint8ClampedArray(bufferSize);
        this.composedBuffer = new Uint8ClampedArray(bufferSize);
    }

    /**
     * Get target rectangle position based on location
     */
    private getTargetRect(location: TargetLocation): { x: number; y: number; w: number; h: number } {
        const { fieldWidth, fieldHeight } = this.config;
        const targetSize = Math.floor(fieldWidth * 0.15); // 15% of field
        const centerX = Math.floor(fieldWidth / 2);
        const centerY = Math.floor(fieldHeight / 2);
        const offset = Math.floor(fieldWidth * 0.2); // 20% offset from center

        switch (location) {
            case 'up':
                return { x: centerX - targetSize / 2, y: centerY - offset - targetSize / 2, w: targetSize, h: targetSize };
            case 'down':
                return { x: centerX - targetSize / 2, y: centerY + offset - targetSize / 2, w: targetSize, h: targetSize };
            case 'left':
                return { x: centerX - offset - targetSize / 2, y: centerY - targetSize / 2, w: targetSize, h: targetSize };
            case 'right':
                return { x: centerX + offset - targetSize / 2, y: centerY - targetSize / 2, w: targetSize, h: targetSize };
        }
    }

    /**
     * Generate a single frame of RDS
     */
    generateFrame(
        targetLocation: TargetLocation,
        disparityArcsec: number,
        seed: number
    ): StimulusFrame {
        const { fieldWidth, fieldHeight, dotDensity } = this.config;
        const random = seededRandom(seed);

        // Convert disparity to pixels
        const { px: disparityPx, effectiveArcsec } = this.converter.arcsecToPx(disparityArcsec);

        // Get target rectangle
        const target = this.getTargetRect(targetLocation);

        // Generate left eye image (grayscale noise)
        for (let y = 0; y < fieldHeight; y++) {
            for (let x = 0; x < fieldWidth; x++) {
                const idx = (y * fieldWidth + x) * 4;
                const value = random() < dotDensity ? 255 : 0;
                this.leftBuffer[idx] = value;     // R
                this.leftBuffer[idx + 1] = value; // G
                this.leftBuffer[idx + 2] = value; // B
                this.leftBuffer[idx + 3] = 255;   // A
            }
        }

        // Copy left to right initially
        this.rightBuffer.set(this.leftBuffer);

        // Apply horizontal disparity shift to target region in right eye
        // For crossed disparity (depth in front), shift target LEFT in right eye
        // For uncrossed disparity (depth behind), shift target RIGHT in right eye
        const shift = disparityPx; // Positive = crossed (front), Negative = uncrossed (back)

        for (let y = target.y; y < target.y + target.h; y++) {
            if (y < 0 || y >= fieldHeight) continue;

            for (let x = target.x; x < target.x + target.w; x++) {
                if (x < 0 || x >= fieldWidth) continue;

                const srcX = x + shift;
                const dstIdx = (y * fieldWidth + x) * 4;

                if (srcX >= target.x && srcX < target.x + target.w && srcX >= 0 && srcX < fieldWidth) {
                    // Copy from shifted position in left image
                    const srcIdx = (y * fieldWidth + srcX) * 4;
                    this.rightBuffer[dstIdx] = this.leftBuffer[srcIdx];
                    this.rightBuffer[dstIdx + 1] = this.leftBuffer[srcIdx + 1];
                    this.rightBuffer[dstIdx + 2] = this.leftBuffer[srcIdx + 2];
                } else {
                    // Fill with random dots to avoid monocular cues
                    const fillRandom = seededRandom(seed + y * fieldWidth + x);
                    const value = fillRandom() < dotDensity ? 255 : 0;
                    this.rightBuffer[dstIdx] = value;
                    this.rightBuffer[dstIdx + 1] = value;
                    this.rightBuffer[dstIdx + 2] = value;
                }
            }
        }

        // Compose anaglyph (left eye = red channel, right eye = green+blue)
        this.composeAnaglyph();

        // Create ImageData objects
        const leftEye = new ImageData(new Uint8ClampedArray(this.leftBuffer), fieldWidth, fieldHeight);
        const rightEye = new ImageData(new Uint8ClampedArray(this.rightBuffer), fieldWidth, fieldHeight);
        const composed = new ImageData(new Uint8ClampedArray(this.composedBuffer), fieldWidth, fieldHeight);

        return {
            leftEye,
            rightEye,
            composed,
            targetLocation,
            disparityPx,
            disparityArcsec: effectiveArcsec,
            seed,
        };
    }

    /**
     * Compose left and right into anaglyph
     */
    private composeAnaglyph(): void {
        const { fieldWidth, fieldHeight } = this.config;
        const leftBrightness = this.calibration.leftEyeBrightness / 255;
        const rightBrightness = this.calibration.rightEyeBrightness / 255;

        for (let i = 0; i < fieldWidth * fieldHeight; i++) {
            const idx = i * 4;

            // Left eye goes to red channel
            const leftGray = this.leftBuffer[idx];
            // Right eye goes to green+blue (cyan)
            const rightGray = this.rightBuffer[idx];

            this.composedBuffer[idx] = Math.round(leftGray * leftBrightness);     // R (left)
            this.composedBuffer[idx + 1] = Math.round(rightGray * rightBrightness); // G (right)
            this.composedBuffer[idx + 2] = Math.round(rightGray * rightBrightness); // B (right)
            this.composedBuffer[idx + 3] = 255; // A
        }
    }

    /**
     * Render a frame to the canvas
     */
    renderFrame(frame: StimulusFrame): void {
        this.ctx.putImageData(frame.composed, 0, 0);
    }

    /**
     * Render fixation cross
     */
    renderFixation(): void {
        const { fieldWidth, fieldHeight } = this.config;
        const centerX = fieldWidth / 2;
        const centerY = fieldHeight / 2;
        const size = 20;

        // Clear with black
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, fieldWidth, fieldHeight);

        // Draw white cross
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(centerX - size, centerY);
        this.ctx.lineTo(centerX + size, centerY);
        this.ctx.moveTo(centerX, centerY - size);
        this.ctx.lineTo(centerX, centerY + size);
        this.ctx.stroke();
    }

    /**
     * Clear canvas to black
     */
    clear(): void {
        const { fieldWidth, fieldHeight } = this.config;
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, fieldWidth, fieldHeight);
    }

    /**
     * Get a random target location
     */
    static getRandomLocation(seed: number): TargetLocation {
        const locations: TargetLocation[] = ['up', 'down', 'left', 'right'];
        const random = seededRandom(seed);
        return locations[Math.floor(random() * 4)];
    }

    /**
     * Get the converter for external use
     */
    getConverter(): ArcsecConverter {
        return this.converter;
    }
}
