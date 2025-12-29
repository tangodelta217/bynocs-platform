/**
 * BYNOCS - Stereopsis Distance Test
 * Clinical-grade random dot stereogram test - FIXED VERSION
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    TestPhase,
    CalibrationData,
    TrialData,
    TargetLocation,
    TestResults,
    DEFAULT_TEST_CONFIG,
    DEFAULT_RDS_CONFIG,
} from './types';
import { StereoStimulusEngine } from './StereoStimulusEngine';
import { PsychophysicsEngine } from './PsychophysicsEngine';
import { ResultsExporter } from './ResultsExporter';
import { FusionCheck } from './FusionCheck';
import './StereopsisDistance.css';

interface StereopsisDistanceProps {
    patientId?: string;
    onComplete: (results: TestResults) => void;
    onCancel: () => void;
}

export const StereopsisDistance: React.FC<StereopsisDistanceProps> = ({
    patientId,
    onComplete,
    onCancel,
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [phase, setPhase] = useState<TestPhase>('welcome');
    const [calibration, setCalibration] = useState<CalibrationData | null>(null);
    const [distanceConfirmed, setDistanceConfirmed] = useState(false);
    const [fusionPassed, setFusionPassed] = useState(false);
    const [viewingDistanceCm, setViewingDistanceCm] = useState(300);

    // Test state
    const [trials, setTrials] = useState<TrialData[]>([]);
    const [currentTrialIndex, setCurrentTrialIndex] = useState(0);
    const [trialPhase, setTrialPhase] = useState<'idle' | 'fixation' | 'stimulus' | 'response' | 'feedback' | 'iti'>('idle');
    const [startTime, setStartTime] = useState(0);
    const stimulusOnsetTimeRef = useRef(0);

    // Use refs for values needed in callbacks to avoid stale closures
    const trialPhaseRef = useRef(trialPhase);
    const currentTargetRef = useRef<TargetLocation>('up');
    const currentDisparityRef = useRef(400);
    const isCatchTrialRef = useRef(false);
    const practiceModeRef = useRef(true);
    const practiceCountRef = useRef(0);
    const responseProcessedRef = useRef(false);

    // Engines
    const psychophysicsRef = useRef<PsychophysicsEngine | null>(null);
    const stimulusEngineRef = useRef<StereoStimulusEngine | null>(null);

    // Current trial data (for display)
    const [currentTarget, setCurrentTarget] = useState<TargetLocation>('up');
    const [practiceMode, setPracticeMode] = useState(true);
    const [practiceCount, setPracticeCount] = useState(0);

    // Results
    const [results, setResults] = useState<TestResults | null>(null);

    // Keep refs in sync
    useEffect(() => { trialPhaseRef.current = trialPhase; }, [trialPhase]);

    // Load calibration from localStorage
    useEffect(() => {
        const saved = localStorage.getItem('bynocs_global_calibration');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                const calibrationData: CalibrationData = {
                    pxPerCm: data.pxPerCm || 37.8,
                    pxPerMm: (data.pxPerCm || 37.8) / 10,
                    viewingDistanceCm: 300,
                    viewingDistanceMm: 3000,
                    leftEyeColor: data.leftEyeColor || '#FF0000',
                    rightEyeColor: data.rightEyeColor || '#00FFFF',
                    leftEyeBrightness: data.leftEyeBrightness || 255,
                    rightEyeBrightness: data.rightEyeBrightness || 255,
                    calibratedAt: data.calibratedAt || new Date().toISOString(),
                };
                setCalibration(calibrationData);
            } catch (e) {
                console.error('Failed to parse calibration');
            }
        }
    }, []);

    // Handle key presses for responses
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Accept keys during stimulus OR response phase
            if (trialPhaseRef.current !== 'stimulus' && trialPhaseRef.current !== 'response') return;
            if (responseProcessedRef.current) return;

            let response: TargetLocation | null = null;

            switch (e.code) {
                case 'ArrowUp': response = 'up'; break;
                case 'ArrowDown': response = 'down'; break;
                case 'ArrowLeft': response = 'left'; break;
                case 'ArrowRight': response = 'right'; break;
                default: return;
            }

            if (response) {
                e.preventDefault();
                processResponse(response);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []); // Empty deps - uses refs

    // Process user response
    const processResponse = useCallback((response: TargetLocation) => {
        if (responseProcessedRef.current) return;
        responseProcessedRef.current = true;

        const rtMs = Date.now() - stimulusOnsetTimeRef.current;
        const correct = response === currentTargetRef.current;

        const trial: TrialData = {
            trialIndex: currentTrialIndex,
            timestamp: Date.now(),
            targetLocation: currentTargetRef.current,
            disparityArcsecRequested: isCatchTrialRef.current ? 0 : currentDisparityRef.current,
            disparityArcsecEffective: isCatchTrialRef.current ? 0 : currentDisparityRef.current,
            disparityPx: 0,
            userResponse: response,
            correct,
            rtMs,
            isCatch: isCatchTrialRef.current,
            seed: currentTrialIndex * 1000,
            phase: practiceModeRef.current ? 'practice' : 'test',
        };

        setTrials(prev => [...prev, trial]);

        // Update staircase (only for test trials, not catch)
        if (!practiceModeRef.current && psychophysicsRef.current) {
            psychophysicsRef.current.processResponse(correct, isCatchTrialRef.current);
        }

        // Show feedback or move to next
        if (practiceModeRef.current) {
            setTrialPhase('feedback');
            setTimeout(() => {
                practiceCountRef.current++;
                setPracticeCount(practiceCountRef.current);

                if (practiceCountRef.current >= DEFAULT_TEST_CONFIG.practiceTrials) {
                    practiceModeRef.current = false;
                    setPracticeMode(false);
                    setCurrentTrialIndex(0);
                }
                startNextTrial();
            }, DEFAULT_TEST_CONFIG.trial.feedbackDurationMs);
        } else {
            if (psychophysicsRef.current?.isFinished()) {
                finishTest();
            } else {
                setTrialPhase('iti');
                setTimeout(() => {
                    setCurrentTrialIndex(i => i + 1);
                    startNextTrial();
                }, DEFAULT_TEST_CONFIG.trial.itiDurationMs);
            }
        }
    }, [currentTrialIndex]);

    // Start next trial
    const startNextTrial = useCallback(() => {
        if (!stimulusEngineRef.current || !psychophysicsRef.current) {
            console.error('Engines not initialized!');
            return;
        }

        responseProcessedRef.current = false;

        // Determine trial parameters
        const isCatch = !practiceModeRef.current && psychophysicsRef.current.shouldBeCatchTrial();
        const disparity = practiceModeRef.current
            ? 400 // Easy disparity for practice
            : (isCatch ? 0 : psychophysicsRef.current.getCurrentArcsec());
        const target = StereoStimulusEngine.getRandomLocation(Date.now());

        // Store in refs for callback access
        isCatchTrialRef.current = isCatch;
        currentDisparityRef.current = disparity;
        currentTargetRef.current = target;

        // Update display state
        setCurrentTarget(target);

        console.log(`Starting trial: target=${target}, disparity=${disparity}, catch=${isCatch}`);

        // Fixation phase
        setTrialPhase('fixation');
        stimulusEngineRef.current.renderFixation();

        setTimeout(() => {
            if (!stimulusEngineRef.current) return;

            // Stimulus phase
            setTrialPhase('stimulus');
            stimulusOnsetTimeRef.current = Date.now();

            console.log(`Rendering stimulus: disparity=${disparity}`);
            const frame = stimulusEngineRef.current.generateFrame(target, disparity, Date.now());
            stimulusEngineRef.current.renderFrame(frame);

            setTimeout(() => {
                // Response phase (if not already responded)
                if (!responseProcessedRef.current) {
                    setTrialPhase('response');
                }

                // Timeout handler
                setTimeout(() => {
                    if (!responseProcessedRef.current && trialPhaseRef.current === 'response') {
                        // Auto-respond (random guess as timeout)
                        const guesses: TargetLocation[] = ['up', 'down', 'left', 'right'];
                        const randomGuess = guesses[Math.floor(Math.random() * 4)];
                        processResponse(randomGuess);
                    }
                }, DEFAULT_TEST_CONFIG.trial.maxResponseTimeMs);

            }, DEFAULT_TEST_CONFIG.trial.stimulusDurationMs);

        }, DEFAULT_TEST_CONFIG.trial.fixationDurationMs);
    }, [processResponse]);

    // Finish test and calculate results
    const finishTest = useCallback(() => {
        if (!psychophysicsRef.current) return;

        const threshold = psychophysicsRef.current.calculateThreshold();
        const reversalLevels = psychophysicsRef.current.getReversalLevels();
        const testTrialsOnly = trials.filter(t => t.phase === 'test');
        const rtStats = ResultsExporter.calculateRTStats(testTrialsOnly);
        const quality = ResultsExporter.assessQuality(
            trials,
            threshold.arcsec,
            reversalLevels,
            !!calibration,
            distanceConfirmed,
            fusionPassed
        );

        const catchTrials = trials.filter(t => t.isCatch);
        const testTrials = trials.filter(t => t.phase === 'test' && !t.isCatch);

        const finalResults: TestResults = {
            thresholdArcsec: threshold.arcsec,
            thresholdLogArcsec: threshold.logArcsec,
            confidenceIntervalLow: threshold.ci95[0],
            confidenceIntervalHigh: threshold.ci95[1],
            overallAccuracy: testTrials.length > 0 ? testTrials.filter(t => t.correct).length / testTrials.length : 0,
            catchTrialAccuracy: catchTrials.length > 0 ? catchTrials.filter(t => t.correct).length / catchTrials.length : 0,
            meanRtMs: rtStats.mean,
            medianRtMs: rtStats.median,
            qualityFlags: quality.flags,
            qualityScore: quality.score,
            totalTrials: trials.length,
            catchTrials: catchTrials.length,
            reversals: reversalLevels.length,
            durationSeconds: (Date.now() - startTime) / 1000,
            viewingDistanceCm,
            pxPerCm: calibration?.pxPerCm || 37.8,
            trials,
            reversalLevels,
        };

        setResults(finalResults);
        setPhase('results');
    }, [trials, calibration, distanceConfirmed, fusionPassed, startTime, viewingDistanceCm]);

    // Initialize engines when canvas is available AND phase is testing
    useEffect(() => {
        if (phase !== 'testing') return;
        if (!calibration) return;
        if (!canvasRef.current) return;
        if (stimulusEngineRef.current) return; // Already initialized

        console.log('Canvas mounted, initializing engines...');

        // Update viewing distance
        const updatedCalibration: CalibrationData = {
            ...calibration,
            viewingDistanceCm,
            viewingDistanceMm: viewingDistanceCm * 10,
        };

        // Initialize engines
        psychophysicsRef.current = new PsychophysicsEngine();
        stimulusEngineRef.current = new StereoStimulusEngine(
            canvasRef.current,
            DEFAULT_RDS_CONFIG,
            updatedCalibration
        );

        console.log('Engines initialized!', {
            psycho: !!psychophysicsRef.current,
            stimulus: !!stimulusEngineRef.current
        });

        // Start first trial
        setTimeout(() => {
            console.log('Starting first trial...');
            startNextTrial();
        }, 200);
    }, [phase, calibration, viewingDistanceCm, startNextTrial]);

    // Start test - just change phase, useEffect handles the rest
    const handleStartTest = useCallback(() => {
        if (!calibration) {
            console.error('Missing calibration');
            return;
        }

        console.log('handleStartTest called - changing to testing phase');

        // Reset state
        practiceModeRef.current = true;
        practiceCountRef.current = 0;
        stimulusEngineRef.current = null; // Reset so useEffect re-initializes
        psychophysicsRef.current = null;
        setPracticeMode(true);
        setPracticeCount(0);
        setTrials([]);
        setCurrentTrialIndex(0);
        setStartTime(Date.now());

        // Change phase - this will mount the canvas
        // useEffect will see the canvas and initialize engines
        setPhase('testing');
    }, [calibration]);

    // Render based on phase
    const renderPhase = () => {
        switch (phase) {
            case 'welcome':
                return (
                    <div className="wizard-step welcome">
                        <h1>Stereopsis Distance Test</h1>
                        <p>This test measures your stereo vision (depth perception) at distance.</p>

                        <div className="requirements">
                            <h3>Requirements:</h3>
                            <ul>
                                <li>Red-Cyan anaglyph glasses</li>
                                <li>Screen calibrated (physical size)</li>
                                <li>Viewing distance: 3 meters (measured)</li>
                                <li>Quiet environment</li>
                            </ul>
                        </div>

                        <div className="instructions">
                            <h3>Task:</h3>
                            <p>
                                You will see a pattern of random dots. Hidden in this pattern is a square
                                that appears to "float" in front of the screen.
                            </p>
                            <p>
                                Press the <strong>arrow key</strong> (↑↓←→) corresponding to the
                                position of the floating square.
                            </p>
                        </div>

                        <button className="btn-primary" onClick={() => setPhase('calibration_check')}>
                            Continue
                        </button>
                        <button className="btn-cancel" onClick={onCancel}>Cancel</button>
                    </div>
                );

            case 'calibration_check':
                return (
                    <div className="wizard-step calibration-check">
                        <h2>Calibration Check</h2>

                        {calibration ? (
                            <div className="status-ok">
                                <span className="icon">✓</span>
                                <p>Screen calibration found</p>
                                <p className="detail">
                                    Resolution: {calibration.pxPerCm.toFixed(1)} px/cm
                                    <br />
                                    Calibrated: {new Date(calibration.calibratedAt).toLocaleDateString()}
                                </p>
                            </div>
                        ) : (
                            <div className="status-warning">
                                <span className="icon">⚠</span>
                                <p>No calibration found</p>
                                <p className="detail">
                                    Results may not be accurate without screen calibration.
                                    Please run Global Calibration first.
                                </p>
                            </div>
                        )}

                        <button
                            className="btn-primary"
                            onClick={() => setPhase('distance_setup')}
                            disabled={!calibration}
                        >
                            Continue
                        </button>
                        <button className="btn-cancel" onClick={onCancel}>Cancel</button>
                    </div>
                );

            case 'distance_setup':
                return (
                    <div className="wizard-step distance-setup">
                        <h2>Viewing Distance</h2>

                        <p>This test requires a viewing distance of <strong>3 meters (300 cm)</strong>.</p>

                        <div className="distance-input">
                            <label>Viewing Distance (cm):</label>
                            <input
                                type="number"
                                value={viewingDistanceCm}
                                onChange={(e) => setViewingDistanceCm(parseInt(e.target.value) || 300)}
                                min={100}
                                max={600}
                            />
                        </div>

                        <div className="confirm-box">
                            <label>
                                <input
                                    type="checkbox"
                                    checked={distanceConfirmed}
                                    onChange={(e) => setDistanceConfirmed(e.target.checked)}
                                />
                                I have measured the distance with a tape measure and confirm it is accurate.
                            </label>
                        </div>

                        <button
                            className="btn-primary"
                            onClick={() => setPhase('fusion_check')}
                        >
                            Continue
                        </button>
                        <button className="btn-back" onClick={() => setPhase('calibration_check')}>
                            Back
                        </button>
                    </div>
                );

            case 'fusion_check':
                return calibration ? (
                    <FusionCheck
                        calibration={calibration}
                        onPass={() => { setFusionPassed(true); setPhase('practice'); }}
                        onFail={() => { setFusionPassed(false); }}
                        onSkip={() => setPhase('practice')}
                    />
                ) : null;

            case 'practice':
                return (
                    <div className="wizard-step practice-intro">
                        <h2>Practice Trials</h2>

                        <p>
                            You will now complete {DEFAULT_TEST_CONFIG.practiceTrials} practice trials
                            to familiarize yourself with the task.
                        </p>

                        <div className="key-guide">
                            <div className="key">↑</div>
                            <div className="horizontal">
                                <div className="key">←</div>
                                <div className="key">→</div>
                            </div>
                            <div className="key">↓</div>
                        </div>

                        <p>Press the arrow key matching the position of the floating square.</p>

                        <button className="btn-primary" onClick={handleStartTest}>
                            Start Practice
                        </button>
                    </div>
                );

            case 'testing':
                return (
                    <div className="test-screen">
                        <canvas
                            ref={canvasRef}
                            width={DEFAULT_RDS_CONFIG.fieldWidth}
                            height={DEFAULT_RDS_CONFIG.fieldHeight}
                            className="stimulus-canvas"
                        />

                        <div className="test-info">
                            {practiceMode ? (
                                <span className="practice-badge">PRACTICE {practiceCount + 1}/{DEFAULT_TEST_CONFIG.practiceTrials}</span>
                            ) : (
                                <span className="trial-counter">Trial {currentTrialIndex + 1}</span>
                            )}

                            {(trialPhase === 'stimulus' || trialPhase === 'response') && (
                                <span className="prompt">Press arrow key (↑↓←→)</span>
                            )}

                            {trialPhase === 'feedback' && trials.length > 0 && (
                                <span className={`feedback ${trials[trials.length - 1]?.correct ? 'correct' : 'incorrect'}`}>
                                    {trials[trials.length - 1]?.correct ? '✓ Correct!' : '✗ Wrong'}
                                </span>
                            )}

                            {trialPhase === 'fixation' && (
                                <span className="fixation-prompt">Focus on the cross...</span>
                            )}
                        </div>

                        {/* Always show response buttons during stimulus/response for touch/accessibility */}
                        {(trialPhase === 'stimulus' || trialPhase === 'response') && (
                            <div className="response-buttons">
                                <button className="btn-arrow up" onClick={() => processResponse('up')}>↑</button>
                                <div className="horizontal">
                                    <button className="btn-arrow left" onClick={() => processResponse('left')}>←</button>
                                    <button className="btn-arrow right" onClick={() => processResponse('right')}>→</button>
                                </div>
                                <button className="btn-arrow down" onClick={() => processResponse('down')}>↓</button>
                            </div>
                        )}
                    </div>
                );

            case 'results':
                return results ? (
                    <div className="wizard-step results">
                        <h2>Test Complete</h2>

                        <div className="result-card">
                            <div className="threshold">
                                <span className="value">{Math.round(results.thresholdArcsec)}</span>
                                <span className="unit">arcsec</span>
                            </div>
                            <div className="ci">
                                95% CI: {Math.round(results.confidenceIntervalLow)} - {Math.round(results.confidenceIntervalHigh)} arcsec
                            </div>
                        </div>

                        <div className="quality-score">
                            <span className="label">Quality Score:</span>
                            <span className={`score ${results.qualityScore >= 70 ? 'good' : results.qualityScore >= 50 ? 'moderate' : 'poor'}`}>
                                {results.qualityScore}/100
                            </span>
                        </div>

                        {results.qualityFlags.length > 0 && (
                            <div className="quality-flags">
                                <h4>Quality Warnings:</h4>
                                <ul>
                                    {results.qualityFlags.map(flag => (
                                        <li key={flag}>{flag.replace(/_/g, ' ')}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div className="stats">
                            <div className="stat">
                                <span className="label">Accuracy</span>
                                <span className="value">{(results.overallAccuracy * 100).toFixed(0)}%</span>
                            </div>
                            <div className="stat">
                                <span className="label">Catch Accuracy</span>
                                <span className="value">{(results.catchTrialAccuracy * 100).toFixed(0)}%</span>
                            </div>
                            <div className="stat">
                                <span className="label">Mean RT</span>
                                <span className="value">{Math.round(results.meanRtMs)} ms</span>
                            </div>
                            <div className="stat">
                                <span className="label">Duration</span>
                                <span className="value">{Math.round(results.durationSeconds)} s</span>
                            </div>
                        </div>

                        <div className="export-buttons">
                            <button onClick={() => ResultsExporter.downloadJSON(results, patientId)}>
                                Export JSON
                            </button>
                            <button onClick={() => ResultsExporter.downloadCSV(results.trials, patientId)}>
                                Export CSV
                            </button>
                        </div>

                        <button className="btn-primary" onClick={() => onComplete(results)}>
                            Finish
                        </button>
                    </div>
                ) : null;

            default:
                return null;
        }
    };

    return (
        <div className="stereopsis-distance">
            {renderPhase()}
        </div>
    );
};

export default StereopsisDistance;
