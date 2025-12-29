/**
 * BYNOCS Clone - Stereopsis Test (Random Dot Stereogram)
 * Tests depth perception using binocular disparity
 */

import React, { useRef, useEffect, useState, useCallback } from 'react';
import './StereopsisTest.css';

interface ActivitySettings {
    sessionId: string;
    patientId: string;
    maxLevels: number;
    responseTimeMs: number;
}

interface TrialResult {
    level: number;
    disparity: number; // arcseconds
    correct: boolean;
    responseTime: number;
}

interface TestResults {
    activityId: string;
    score: number;
    duration: number;
    threshold: number; // arcseconds
    levelsCompleted: number;
    correctResponses: number;
    trials: TrialResult[];
}

type TestPhase = 'instructions' | 'testing' | 'results';
type Shape = 'circle' | 'square' | 'triangle' | 'star';

interface StereopsisTestProps {
    settings: ActivitySettings;
    onComplete: (results: TestResults) => void;
    onError: (error: string) => void;
}

// Disparity levels in arcseconds (easier to harder)
const DISPARITY_LEVELS = [800, 400, 200, 100, 60, 40, 20, 10];

export const StereopsisTest: React.FC<StereopsisTestProps> = ({
    settings,
    onComplete,
    onError,
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [phase, setPhase] = useState<TestPhase>('instructions');
    const [level, setLevel] = useState(0);
    const [trials, setTrials] = useState<TrialResult[]>([]);
    const [currentShape, setCurrentShape] = useState<Shape>('circle');
    const [shapePosition, setShapePosition] = useState<'left' | 'center' | 'right'>('center');
    const [showFeedback, setShowFeedback] = useState<'correct' | 'wrong' | null>(null);
    const [seed, setSeed] = useState(Date.now());

    const startTimeRef = useRef(Date.now());
    const trialStartRef = useRef(Date.now());

    const WIDTH = 1000;
    const HEIGHT = 700;
    const DOT_SIZE = 3;
    const DOT_DENSITY = 0.3;

    // Seeded random
    const seededRandom = useCallback((s: number) => {
        const x = Math.sin(s) * 10000;
        return x - Math.floor(x);
    }, []);

    // Generate random dot pattern
    const generateDots = useCallback((
        ctx: CanvasRenderingContext2D,
        disparity: number,
        shape: Shape,
        position: 'left' | 'center' | 'right',
    ) => {
        const centerX = WIDTH / 2;
        const centerY = HEIGHT / 2;
        const shapeSize = 80;

        // Calculate shape center based on position
        let shapeCenterX = centerX;
        if (position === 'left') shapeCenterX = centerX - 150;
        if (position === 'right') shapeCenterX = centerX + 150;

        // Generate base pattern
        const numDots = Math.floor((WIDTH * HEIGHT * DOT_DENSITY) / (DOT_SIZE * DOT_SIZE));

        for (let i = 0; i < numDots; i++) {
            const dotSeed = seed + i;
            const x = seededRandom(dotSeed) * WIDTH;
            const y = seededRandom(dotSeed + 1000) * HEIGHT;
            const isWhite = seededRandom(dotSeed + 2000) > 0.5;

            // Check if dot is inside shape
            const inShape = isInShape(x, y, shapeCenterX, centerY, shapeSize, shape);

            // Apply disparity shift for dots inside shape (for anaglyph)
            const shift = inShape ? disparity / 10 : 0; // Simplified disparity

            // Draw for left eye (red channel)
            ctx.fillStyle = isWhite ? 'rgba(255, 0, 0, 1)' : 'rgba(0, 0, 0, 0)';
            ctx.fillRect(x - shift / 2, y, DOT_SIZE, DOT_SIZE);

            // Draw for right eye (cyan channel)
            ctx.fillStyle = isWhite ? 'rgba(0, 255, 255, 1)' : 'rgba(0, 0, 0, 0)';
            ctx.globalCompositeOperation = 'lighten';
            ctx.fillRect(x + shift / 2, y, DOT_SIZE, DOT_SIZE);
            ctx.globalCompositeOperation = 'source-over';
        }
    }, [seed, seededRandom]);

    const isInShape = (
        x: number, y: number,
        cx: number, cy: number,
        size: number,
        shape: Shape,
    ): boolean => {
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);

        switch (shape) {
            case 'circle':
                return dist < size;
            case 'square':
                return Math.abs(dx) < size && Math.abs(dy) < size;
            case 'triangle':
                // Simple triangle check
                return dy > -size && dy < size * 0.5 && Math.abs(dx) < (size - dy) * 0.6;
            case 'star':
                // Approximate star as circle for simplicity
                return dist < size;
            default:
                return false;
        }
    };

    // Draw function
    const draw = useCallback((ctx: CanvasRenderingContext2D) => {
        // Black background
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        if (phase === 'instructions') {
            drawInstructions(ctx);
        } else if (phase === 'testing') {
            drawTest(ctx);
        } else if (phase === 'results') {
            drawResults(ctx);
        }
    }, [phase, level, currentShape, shapePosition, showFeedback, generateDots]);

    const drawInstructions = (ctx: CanvasRenderingContext2D) => {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('Stereopsis Test (Random Dot Stereogram)', 50, 50);

        ctx.font = '16px Arial';
        ctx.fillStyle = '#cccccc';

        const instructions = [
            '',
            '1. Purpose: To measure your depth perception (stereopsis)',
            '',
            '2. Requirements: Red-Cyan anaglyph glasses',
            '   - Left eye: RED lens',
            '   - Right eye: CYAN lens',
            '',
            '3. Instructions:',
            '   - A hidden shape will appear to "pop out" from the dots',
            '   - Identify where the shape is located',
            '   - Press LEFT, CENTER, or RIGHT arrow key',
            '',
            '4. Keys:',
            '   ← LEFT arrow - Shape is on the left',
            '   ↓ DOWN arrow - Shape is in the center',
            '   → RIGHT arrow - Shape is on the right',
            '',
            '',
            'Put on your anaglyph glasses and press SPACE to start',
        ];

        instructions.forEach((line, i) => {
            ctx.fillText(line, 70, 90 + i * 26);
        });
    };

    const drawTest = (ctx: CanvasRenderingContext2D) => {
        // Generate stereogram
        const disparity = DISPARITY_LEVELS[level] || DISPARITY_LEVELS[DISPARITY_LEVELS.length - 1];
        generateDots(ctx, disparity, currentShape, shapePosition);

        // Level indicator
        ctx.fillStyle = '#333333';
        ctx.font = '14px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(`Level ${level + 1} / ${settings.maxLevels || DISPARITY_LEVELS.length}`, WIDTH - 20, 30);
        ctx.fillText(`Disparity: ${disparity}" arc`, WIDTH - 20, 50);

        // Feedback
        if (showFeedback) {
            ctx.fillStyle = showFeedback === 'correct' ? '#4ecdc4' : '#ff6b6b';
            ctx.font = 'bold 48px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(showFeedback === 'correct' ? '✓' : '✗', WIDTH / 2, HEIGHT / 2);
        }
    };

    const drawResults = (ctx: CanvasRenderingContext2D) => {
        const correctCount = trials.filter(t => t.correct).length;
        const threshold = calculateThreshold();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 28px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Test Complete', WIDTH / 2, 100);

        ctx.font = '20px Arial';
        ctx.fillStyle = '#4ecdc4';
        ctx.fillText(`Stereopsis Threshold: ${threshold} arcseconds`, WIDTH / 2, 180);
        ctx.fillText(`Correct: ${correctCount} / ${trials.length}`, WIDTH / 2, 220);

        // Interpretation
        ctx.font = '18px Arial';
        ctx.fillStyle = '#888888';
        let interpretation = '';
        if (threshold <= 40) {
            interpretation = 'Normal stereopsis';
            ctx.fillStyle = '#4ecdc4';
        } else if (threshold <= 100) {
            interpretation = 'Mild stereopsis deficit';
            ctx.fillStyle = '#f59e0b';
        } else {
            interpretation = 'Significant stereopsis deficit';
            ctx.fillStyle = '#ff6b6b';
        }
        ctx.fillText(interpretation, WIDTH / 2, 280);

        ctx.fillStyle = '#666666';
        ctx.font = '14px Arial';
        ctx.fillText('Submitting results...', WIDTH / 2, 340);
    };

    const calculateThreshold = (): number => {
        // Find the finest disparity level with correct response
        let threshold = DISPARITY_LEVELS[0];
        for (const trial of trials) {
            if (trial.correct && trial.disparity < threshold) {
                threshold = trial.disparity;
            }
        }
        return threshold;
    };

    // Animation loop
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        draw(ctx);
    }, [draw]);

    // Keyboard handling
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (phase === 'instructions' && e.code === 'Space') {
                e.preventDefault();
                startTest();
            } else if (phase === 'testing' && !showFeedback) {
                let response: 'left' | 'center' | 'right' | null = null;

                if (e.code === 'ArrowLeft') response = 'left';
                if (e.code === 'ArrowDown') response = 'center';
                if (e.code === 'ArrowRight') response = 'right';

                if (response) {
                    e.preventDefault();
                    handleResponse(response);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [phase, showFeedback, shapePosition, level]);

    const startTest = () => {
        setPhase('testing');
        setLevel(0);
        setTrials([]);
        startTimeRef.current = Date.now();
        setupTrial(0);
    };

    const setupTrial = (lvl: number) => {
        // Randomize shape and position
        const shapes: Shape[] = ['circle', 'square', 'triangle'];
        const positions: ('left' | 'center' | 'right')[] = ['left', 'center', 'right'];

        setCurrentShape(shapes[Math.floor(Math.random() * shapes.length)]);
        setShapePosition(positions[Math.floor(Math.random() * positions.length)]);
        setSeed(Date.now());
        trialStartRef.current = Date.now();
    };

    const handleResponse = (response: 'left' | 'center' | 'right') => {
        const correct = response === shapePosition;
        const responseTime = Date.now() - trialStartRef.current;
        const disparity = DISPARITY_LEVELS[level] || DISPARITY_LEVELS[DISPARITY_LEVELS.length - 1];

        const trial: TrialResult = {
            level,
            disparity,
            correct,
            responseTime,
        };

        const newTrials = [...trials, trial];
        setTrials(newTrials);

        // Show feedback
        setShowFeedback(correct ? 'correct' : 'wrong');

        setTimeout(() => {
            setShowFeedback(null);

            // Progress or finish
            const maxLevels = settings.maxLevels || DISPARITY_LEVELS.length;
            if (level + 1 >= maxLevels) {
                finishTest(newTrials);
            } else {
                const nextLevel = correct ? level + 1 : level; // Stay if wrong
                setLevel(nextLevel);
                setupTrial(nextLevel);
            }
        }, 800);
    };

    const finishTest = (allTrials: TrialResult[]) => {
        setPhase('results');

        const threshold = calculateThresholdFromTrials(allTrials);
        const correctCount = allTrials.filter(t => t.correct).length;
        const score = Math.round((correctCount / allTrials.length) * 100);

        const results: TestResults = {
            activityId: 'stereopsis',
            score,
            duration: (Date.now() - startTimeRef.current) / 1000,
            threshold,
            levelsCompleted: Math.max(...allTrials.map(t => t.level)) + 1,
            correctResponses: correctCount,
            trials: allTrials,
        };

        setTimeout(() => onComplete(results), 2000);
    };

    const calculateThresholdFromTrials = (allTrials: TrialResult[]): number => {
        let threshold = DISPARITY_LEVELS[0];
        for (const trial of allTrials) {
            if (trial.correct && trial.disparity < threshold) {
                threshold = trial.disparity;
            }
        }
        return threshold;
    };

    return (
        <div className="stereopsis-test">
            <canvas
                ref={canvasRef}
                width={WIDTH}
                height={HEIGHT}
                className="stereopsis-canvas"
            />
        </div>
    );
};

export default StereopsisTest;
