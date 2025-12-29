/**
 * BYNOCS Clone - Vergence Range Test
 * Measures fusional vergence (convergence and divergence)
 */

import React, { useRef, useEffect, useState, useCallback } from 'react';
import './VergenceTest.css';

interface ActivitySettings {
    sessionId: string;
    patientId: string;
    testType: 'convergence' | 'divergence' | 'both';
    maxPrismDiopters: number;
}

interface TrialResult {
    type: 'convergence' | 'divergence';
    breakPoint: number; // prism diopters
    recoveryPoint: number;
}

interface TestResults {
    activityId: string;
    score: number;
    duration: number;
    convergenceBreak: number;
    convergenceRecovery: number;
    divergenceBreak: number;
    divergenceRecovery: number;
    trials: TrialResult[];
}

type TestPhase = 'instructions' | 'testing' | 'results';
type VergenceType = 'convergence' | 'divergence';

interface VergenceTestProps {
    settings: ActivitySettings;
    onComplete: (results: TestResults) => void;
    onError: (error: string) => void;
}

export const VergenceTest: React.FC<VergenceTestProps> = ({
    settings,
    onComplete,
    onError,
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [phase, setPhase] = useState<TestPhase>('instructions');
    const [vergenceType, setVergenceType] = useState<VergenceType>('convergence');
    const [prismValue, setPrismValue] = useState(0);
    const [isRecovery, setIsRecovery] = useState(false);
    const [trials, setTrials] = useState<TrialResult[]>([]);
    const [currentTrial, setCurrentTrial] = useState<Partial<TrialResult>>({});
    const [isSingleImage, setIsSingleImage] = useState(true);

    const startTimeRef = useRef(Date.now());

    const WIDTH = 1000;
    const HEIGHT = 700;
    const TARGET_SIZE = 30;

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
    }, [phase, vergenceType, prismValue, isRecovery, isSingleImage, trials]);

    const drawInstructions = (ctx: CanvasRenderingContext2D) => {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('Vergence Range Test', 50, 50);

        ctx.font = '16px Arial';
        ctx.fillStyle = '#cccccc';

        const instructions = [
            '',
            '1. Purpose: To measure your fusional vergence range',
            '   (how much your eyes can converge or diverge)',
            '',
            '2. Requirements: Red-Cyan anaglyph glasses',
            '',
            '3. Instructions:',
            '   - Focus on the target in the center',
            '   - The target will slowly separate into two images',
            '   - Press SPACE when you see TWO separate images (break point)',
            '   - Then the images will come back together',
            '   - Press SPACE when you see ONE single image again (recovery)',
            '',
            '4. Controls:',
            '   SPACE - Report break/recovery',
            '   ↑ - Increase separation manually',
            '   ↓ - Decrease separation manually',
            '',
            '',
            'Press SPACE to begin the test',
        ];

        instructions.forEach((line, i) => {
            ctx.fillText(line, 70, 90 + i * 24);
        });
    };

    const drawTest = (ctx: CanvasRenderingContext2D) => {
        const centerX = WIDTH / 2;
        const centerY = HEIGHT / 2;

        // Calculate separation based on prism value
        // Positive for convergence (targets move outward)
        // Negative for divergence (targets move inward)
        const separation = vergenceType === 'convergence' ? prismValue * 2 : -prismValue * 2;

        // Draw left eye target (red)
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(centerX - separation, centerY, TARGET_SIZE, 0, Math.PI * 2);
        ctx.fill();

        // Draw right eye target (cyan)
        ctx.fillStyle = '#00ffff';
        ctx.globalCompositeOperation = 'lighten';
        ctx.beginPath();
        ctx.arc(centerX + separation, centerY, TARGET_SIZE, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';

        // Fixation cross
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(centerX - 10, centerY);
        ctx.lineTo(centerX + 10, centerY);
        ctx.moveTo(centerX, centerY - 10);
        ctx.lineTo(centerX, centerY + 10);
        ctx.stroke();

        // Info panel
        ctx.fillStyle = '#333333';
        ctx.font = '14px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`Type: ${vergenceType.toUpperCase()}`, 20, 30);
        ctx.fillText(`Prism: ${prismValue.toFixed(1)} Δ`, 20, 50);
        ctx.fillText(`Phase: ${isRecovery ? 'RECOVERY' : 'BREAK'}`, 20, 70);

        // Instructions
        ctx.textAlign = 'center';
        ctx.fillStyle = '#888888';
        if (!isRecovery) {
            ctx.fillText('Press SPACE when you see TWO images (diplopia)', WIDTH / 2, HEIGHT - 50);
        } else {
            ctx.fillText('Press SPACE when you see ONE image again (fusion)', WIDTH / 2, HEIGHT - 50);
        }

        // Status indicator
        ctx.fillStyle = isSingleImage ? '#4ecdc4' : '#ff6b6b';
        ctx.beginPath();
        ctx.arc(WIDTH - 30, 30, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(isSingleImage ? 'FUSED' : 'DIPLOPIA', WIDTH - 50, 35);
    };

    const drawResults = (ctx: CanvasRenderingContext2D) => {
        const convTrial = trials.find(t => t.type === 'convergence');
        const divTrial = trials.find(t => t.type === 'divergence');

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 28px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Test Complete', WIDTH / 2, 80);

        ctx.font = '20px Arial';
        ctx.fillStyle = '#4ecdc4';

        let y = 150;
        if (convTrial) {
            ctx.fillText(`Convergence: Break ${convTrial.breakPoint}Δ / Recovery ${convTrial.recoveryPoint}Δ`, WIDTH / 2, y);
            y += 40;
        }
        if (divTrial) {
            ctx.fillText(`Divergence: Break ${divTrial.breakPoint}Δ / Recovery ${divTrial.recoveryPoint}Δ`, WIDTH / 2, y);
            y += 40;
        }

        // Reference ranges
        ctx.font = '16px Arial';
        ctx.fillStyle = '#888888';
        y += 30;
        ctx.fillText('Reference Ranges (Near):', WIDTH / 2, y);
        y += 30;
        ctx.fillText('Convergence: 25-45Δ (Break) / 15-35Δ (Recovery)', WIDTH / 2, y);
        y += 25;
        ctx.fillText('Divergence: 6-12Δ (Break) / 4-8Δ (Recovery)', WIDTH / 2, y);

        ctx.fillStyle = '#666666';
        ctx.font = '14px Arial';
        ctx.fillText('Submitting results...', WIDTH / 2, HEIGHT - 50);
    };

    // Animation loop with auto-progression
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationId: number;
        let lastTime = performance.now();

        const animate = (time: number) => {
            const delta = time - lastTime;
            lastTime = time;

            // Auto-increase prism value during testing
            if (phase === 'testing' && !isRecovery) {
                const maxPrism = settings.maxPrismDiopters || 45;
                if (prismValue < maxPrism) {
                    setPrismValue(v => Math.min(v + delta * 0.01, maxPrism));
                }
            } else if (phase === 'testing' && isRecovery) {
                if (prismValue > 0) {
                    setPrismValue(v => Math.max(v - delta * 0.015, 0));
                }
            }

            draw(ctx);
            animationId = requestAnimationFrame(animate);
        };

        animationId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animationId);
    }, [draw, phase, isRecovery, settings.maxPrismDiopters]);

    // Keyboard handling
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (phase === 'instructions' && e.code === 'Space') {
                e.preventDefault();
                startTest();
            } else if (phase === 'testing') {
                if (e.code === 'Space') {
                    e.preventDefault();
                    handleReport();
                } else if (e.code === 'ArrowUp') {
                    e.preventDefault();
                    setPrismValue(v => Math.min(v + 1, 45));
                } else if (e.code === 'ArrowDown') {
                    e.preventDefault();
                    setPrismValue(v => Math.max(v - 1, 0));
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [phase, isRecovery, prismValue, vergenceType]);

    const startTest = () => {
        setPhase('testing');
        setTrials([]);
        startTimeRef.current = Date.now();

        // Start with convergence or as configured
        const startType = settings.testType === 'divergence' ? 'divergence' : 'convergence';
        setVergenceType(startType);
        setPrismValue(0);
        setIsRecovery(false);
        setCurrentTrial({ type: startType });
    };

    const handleReport = () => {
        if (!isRecovery) {
            // Break point reported
            setCurrentTrial(t => ({ ...t, breakPoint: prismValue }));
            setIsRecovery(true);
            setIsSingleImage(false);
        } else {
            // Recovery point reported
            const trial: TrialResult = {
                type: vergenceType,
                breakPoint: currentTrial.breakPoint || 0,
                recoveryPoint: prismValue,
            };

            const newTrials = [...trials, trial];
            setTrials(newTrials);
            setIsSingleImage(true);

            // Check if we need to do divergence too
            if (vergenceType === 'convergence' &&
                (settings.testType === 'both' || settings.testType === 'divergence')) {
                // Switch to divergence
                setVergenceType('divergence');
                setPrismValue(0);
                setIsRecovery(false);
                setCurrentTrial({ type: 'divergence' });
            } else if (vergenceType === 'divergence' || settings.testType === 'convergence') {
                // Finish test
                finishTest(newTrials);
            } else {
                finishTest(newTrials);
            }
        }
    };

    const finishTest = (allTrials: TrialResult[]) => {
        setPhase('results');

        const convTrial = allTrials.find(t => t.type === 'convergence');
        const divTrial = allTrials.find(t => t.type === 'divergence');

        // Score based on normal ranges
        let score = 100;
        if (convTrial) {
            if (convTrial.breakPoint < 25) score -= 20;
            if (convTrial.breakPoint > 45) score -= 10;
        }
        if (divTrial) {
            if (divTrial.breakPoint < 6) score -= 20;
            if (divTrial.breakPoint > 12) score -= 10;
        }

        const results: TestResults = {
            activityId: 'vergence',
            score: Math.max(0, score),
            duration: (Date.now() - startTimeRef.current) / 1000,
            convergenceBreak: convTrial?.breakPoint || 0,
            convergenceRecovery: convTrial?.recoveryPoint || 0,
            divergenceBreak: divTrial?.breakPoint || 0,
            divergenceRecovery: divTrial?.recoveryPoint || 0,
            trials: allTrials,
        };

        setTimeout(() => onComplete(results), 2000);
    };

    return (
        <div className="vergence-test">
            <canvas
                ref={canvasRef}
                width={WIDTH}
                height={HEIGHT}
                className="vergence-canvas"
            />
        </div>
    );
};

export default VergenceTest;
