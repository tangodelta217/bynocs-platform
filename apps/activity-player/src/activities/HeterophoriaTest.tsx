/**
 * BYNOCS Clone - Heterophoria Test (Proper Design)
 * Dichoptic semicircle alignment test
 * 
 * Based on original design:
 * - Blue semicircle (left eye) - static
 * - Red semicircle (right eye) - movable/rotatable
 */

import React, { useRef, useEffect, useState, useCallback } from 'react';
import './HeterophoriaTest.css';

interface ActivitySettings {
    sessionId: string;
    patientId: string;
    distance: 'near' | 'far';
    optotypeSize: number;
    maxTrials: number;
}

interface TestResults {
    activityId: string;
    score: number;
    duration: number;
    horizontalDeviation: number;
    verticalDeviation: number;
    rotationDeviation: number;
    diagnosis: string;
    trialsCompleted: number;
    measurements: TrialMeasurement[];
}

interface TrialMeasurement {
    x: number;
    y: number;
    rotation: number;
    time: number;
}

type TestPhase = 'instructions' | 'testing' | 'results';

interface HeterophoriaTestProps {
    settings: ActivitySettings;
    onComplete: (results: TestResults) => void;
    onError: (error: string) => void;
}

export const HeterophoriaTest: React.FC<HeterophoriaTestProps> = ({
    settings,
    onComplete,
    onError,
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [phase, setPhase] = useState<TestPhase>('instructions');
    const [showDetails, setShowDetails] = useState(false);

    // Red semicircle position and rotation
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [rotation, setRotation] = useState(0);

    // Trial tracking
    const [trial, setTrial] = useState(0);
    const [measurements, setMeasurements] = useState<TrialMeasurement[]>([]);
    const startTimeRef = useRef(Date.now());
    const trialStartRef = useRef(Date.now());

    // Canvas dimensions
    const WIDTH = 1200;
    const HEIGHT = 700;

    // Semicircle settings
    const RADIUS = 60;
    const BLUE_X = WIDTH * 0.35;
    const RED_BASE_X = WIDTH * 0.65;
    const CENTER_Y = HEIGHT / 2;

    // Draw function
    const draw = useCallback((ctx: CanvasRenderingContext2D) => {
        // Pure black background
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        if (phase === 'instructions') {
            drawInstructions(ctx);
        } else if (phase === 'testing') {
            drawTest(ctx);
        } else if (phase === 'results') {
            drawResults(ctx);
        }
    }, [phase, position, rotation, showDetails, trial, measurements]);

    const drawInstructions = (ctx: CanvasRenderingContext2D) => {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('Heterophoria', 50, 50);

        ctx.font = '16px Arial';
        ctx.fillStyle = '#cccccc';

        const instructions = [
            '',
            '1. Purpose of this activity: To determine the presence of Heterophoria and its measurement',
            '',
            '2. Keys to be used:',
            '    ○ Up / Down / Left / Right – To move the semi circle to align with the static semi circle',
            '    ○ < key – To rotate the half circle to the left side',
            '    ○ > key – To rotate the half circle to the right side',
            '    ○ Enter – To submit the answer',
            '    ○ D – To show detailed result',
            '',
            '',
            'Press SPACE to start the test',
        ];

        instructions.forEach((line, i) => {
            ctx.fillText(line, 70, 90 + i * 28);
        });

        // Preview semicircles at bottom
        ctx.save();
        ctx.translate(WIDTH / 2 - 100, HEIGHT - 100);
        drawSemicircle(ctx, 0, 0, 30, '#0000ff', 0);
        ctx.restore();

        ctx.save();
        ctx.translate(WIDTH / 2 + 100, HEIGHT - 100);
        drawSemicircle(ctx, 0, 0, 30, '#ff0000', Math.PI);
        ctx.restore();
    };

    const drawTest = (ctx: CanvasRenderingContext2D) => {
        // Blue semicircle (static, left eye) - opens to the right
        ctx.save();
        ctx.translate(BLUE_X, CENTER_Y);
        drawSemicircle(ctx, 0, 0, RADIUS, '#0000ff', 0);
        ctx.restore();

        // Red semicircle (movable, right eye) - opens to the left
        ctx.save();
        ctx.translate(RED_BASE_X + position.x, CENTER_Y + position.y);
        ctx.rotate(rotation * Math.PI / 180);
        drawSemicircle(ctx, 0, 0, RADIUS, '#ff0000', Math.PI);
        ctx.restore();

        // Trial counter (subtle)
        ctx.fillStyle = '#333333';
        ctx.font = '14px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(`Trial ${trial + 1} / ${settings.maxTrials}`, WIDTH - 20, 30);

        // Show details if D pressed
        if (showDetails) {
            ctx.fillStyle = '#666666';
            ctx.font = '14px Arial';
            ctx.textAlign = 'left';
            ctx.fillText(`X: ${position.x.toFixed(1)}  Y: ${position.y.toFixed(1)}  Rotation: ${rotation.toFixed(1)}°`, 20, HEIGHT - 20);
        }
    };

    const drawResults = (ctx: CanvasRenderingContext2D) => {
        const avgX = measurements.reduce((sum, m) => sum + m.x, 0) / measurements.length;
        const avgY = measurements.reduce((sum, m) => sum + m.y, 0) / measurements.length;
        const avgRot = measurements.reduce((sum, m) => sum + m.rotation, 0) / measurements.length;

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 28px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Test Complete', WIDTH / 2, 100);

        ctx.font = '20px Arial';
        ctx.fillStyle = '#4ecdc4';
        ctx.fillText(`Horizontal Deviation: ${avgX.toFixed(1)} Δ`, WIDTH / 2, 180);
        ctx.fillText(`Vertical Deviation: ${avgY.toFixed(1)} Δ`, WIDTH / 2, 220);
        ctx.fillText(`Rotation: ${avgRot.toFixed(1)}°`, WIDTH / 2, 260);

        const diagnosis = getDiagnosis(avgX, avgY);
        ctx.font = 'bold 24px Arial';
        ctx.fillStyle = diagnosis.includes('Normal') ? '#4ecdc4' : '#ff6b6b';
        ctx.fillText(diagnosis, WIDTH / 2, 340);

        ctx.font = '16px Arial';
        ctx.fillStyle = '#888888';
        ctx.fillText('Submitting results...', WIDTH / 2, 420);
    };

    const drawSemicircle = (
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        radius: number,
        color: string,
        startAngle: number
    ) => {
        ctx.beginPath();
        ctx.arc(x, y, radius, startAngle - Math.PI / 2, startAngle + Math.PI / 2);
        ctx.fillStyle = color;
        ctx.fill();
    };

    // Animation loop
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationId: number;
        const animate = () => {
            draw(ctx);
            animationId = requestAnimationFrame(animate);
        };
        animate();

        return () => cancelAnimationFrame(animationId);
    }, [draw]);

    // Keyboard handling
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (phase === 'instructions' && e.code === 'Space') {
                e.preventDefault();
                startTest();
            } else if (phase === 'testing') {
                const moveStep = 2;
                const rotateStep = 2;

                switch (e.code) {
                    case 'ArrowLeft':
                        e.preventDefault();
                        setPosition(p => ({ ...p, x: p.x - moveStep }));
                        break;
                    case 'ArrowRight':
                        e.preventDefault();
                        setPosition(p => ({ ...p, x: p.x + moveStep }));
                        break;
                    case 'ArrowUp':
                        e.preventDefault();
                        setPosition(p => ({ ...p, y: p.y - moveStep }));
                        break;
                    case 'ArrowDown':
                        e.preventDefault();
                        setPosition(p => ({ ...p, y: p.y + moveStep }));
                        break;
                    case 'Comma': // < key
                    case 'Period': // > key
                        e.preventDefault();
                        setRotation(r => r + (e.code === 'Comma' ? -rotateStep : rotateStep));
                        break;
                    case 'KeyD':
                        e.preventDefault();
                        setShowDetails(d => !d);
                        break;
                    case 'Enter':
                        e.preventDefault();
                        submitTrial();
                        break;
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [phase, position, rotation, trial]);

    const startTest = () => {
        setPhase('testing');
        setTrial(0);
        setMeasurements([]);
        setPosition({ x: 0, y: 0 });
        setRotation(0);
        startTimeRef.current = Date.now();
        trialStartRef.current = Date.now();

        // Randomize starting position slightly
        const randomOffset = () => (Math.random() - 0.5) * 40;
        setPosition({ x: randomOffset(), y: randomOffset() });
        setRotation((Math.random() - 0.5) * 20);
    };

    const submitTrial = () => {
        const measurement: TrialMeasurement = {
            x: position.x,
            y: position.y,
            rotation: rotation,
            time: Date.now() - trialStartRef.current,
        };

        const newMeasurements = [...measurements, measurement];
        setMeasurements(newMeasurements);

        const nextTrial = trial + 1;
        if (nextTrial >= settings.maxTrials) {
            finishTest(newMeasurements);
        } else {
            setTrial(nextTrial);
            trialStartRef.current = Date.now();

            // Randomize for next trial
            const randomOffset = () => (Math.random() - 0.5) * 50;
            setPosition({ x: randomOffset(), y: randomOffset() });
            setRotation((Math.random() - 0.5) * 30);
        }
    };

    const finishTest = (allMeasurements: TrialMeasurement[]) => {
        setPhase('results');

        const avgX = allMeasurements.reduce((sum, m) => sum + m.x, 0) / allMeasurements.length;
        const avgY = allMeasurements.reduce((sum, m) => sum + m.y, 0) / allMeasurements.length;
        const avgRot = allMeasurements.reduce((sum, m) => sum + m.rotation, 0) / allMeasurements.length;

        const deviation = Math.abs(avgX) + Math.abs(avgY);
        const score = Math.max(0, Math.min(100, 100 - deviation * 2));

        const results: TestResults = {
            activityId: 'heterophoria',
            score: Math.round(score),
            duration: (Date.now() - startTimeRef.current) / 1000,
            horizontalDeviation: Math.round(avgX * 10) / 10,
            verticalDeviation: Math.round(avgY * 10) / 10,
            rotationDeviation: Math.round(avgRot * 10) / 10,
            diagnosis: getDiagnosis(avgX, avgY),
            trialsCompleted: allMeasurements.length,
            measurements: allMeasurements,
        };

        setTimeout(() => onComplete(results), 2000);
    };

    const getDiagnosis = (h: number, v: number): string => {
        const threshold = 4;
        if (Math.abs(h) < threshold && Math.abs(v) < threshold) {
            return 'Orthophoria (Normal)';
        } else if (h > threshold) {
            return 'Exophoria';
        } else if (h < -threshold) {
            return 'Esophoria';
        } else if (v > threshold) {
            return 'Hyperphoria';
        } else {
            return 'Hypophoria';
        }
    };

    return (
        <div className="heterophoria-test">
            <canvas
                ref={canvasRef}
                width={WIDTH}
                height={HEIGHT}
                className="heterophoria-canvas"
            />
        </div>
    );
};

export default HeterophoriaTest;
