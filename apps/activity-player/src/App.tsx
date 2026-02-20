/**
 * BYNOCS Clone - Activity Player App
 * Main application with Canvas-based activities
 */

import React, { useState, useEffect } from 'react';
import { HeterophoriaTest } from './activities/HeterophoriaTest';
import { StereopsisTest } from './activities/StereopsisTest';
import { VergenceTest } from './activities/VergenceTest';
import { StereopsisDistance } from './activities/StereopsisDistance';
import { GlobalCalibration } from './components/GlobalCalibration';
import './App.css';

// Types
interface ActivitySettings {
    sessionId: string;
    patientId: string;
    distance: 'near' | 'far';
    optotypeSize: number;
    maxTrials: number;
    maxLevels?: number;
    responseTimeMs?: number;
    testType?: 'convergence' | 'divergence' | 'both';
    maxPrismDiopters?: number;
}

interface TestResults {
    activityId: string;
    score: number;
    duration: number;
    [key: string]: unknown;
}

interface GlobalCalibrationData {
    pxPerCm: number;
    visualAcuityNotation: 'meter' | 'feet';
    leftEyeColor: string;
    rightEyeColor: string;
    leftEyeBrightness: number;
    rightEyeBrightness: number;
    calibratedAt: string;
}

type AppPhase = 'calibration' | 'settings' | 'activity' | 'results' | 'error';

// Activity Registry - matches BYNOCS activity_catalog.json
const ACTIVITIES = [
    { id: 'heterophoria', name: 'Heterophoria/Tropia', description: 'Eye alignment assessment' },
    { id: 'stereopsis-distance', name: 'Distance Stereopsis', description: 'Clinical stereo acuity at 3m (requires anaglyph)' },
    { id: 'stereopsis-near', name: 'Near Stereopsis', description: 'Stereo acuity at 40cm (requires anaglyph)' },
    { id: 'vergence-convergence', name: 'Fusional Vergence (Convergence)', description: 'Convergence break/recovery' },
    { id: 'vergence-divergence', name: 'Fusional Vergence (Divergence)', description: 'Divergence break/recovery' },
];

// API Base URL
const API_URL = 'http://localhost:3000';

function App() {
    const [phase, setPhase] = useState<AppPhase>('settings');
    const [activityId, setActivityId] = useState('heterophoria');
    const [globalCalibration, setGlobalCalibration] = useState<GlobalCalibrationData | null>(null);
    const [settings, setSettings] = useState<ActivitySettings>({
        sessionId: '',
        patientId: '',
        distance: 'near',
        optotypeSize: 0.3,
        maxTrials: 5,
        maxLevels: 8,
        testType: 'both',
        maxPrismDiopters: 45,
    });
    const [results, setResults] = useState<TestResults | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Load global calibration from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('bynocs_global_calibration');
        if (saved) {
            try {
                const data = JSON.parse(saved) as GlobalCalibrationData;
                setGlobalCalibration(data);
            } catch (e) {
                console.error('Failed to parse saved calibration');
            }
        }
    }, []);

    // Check for session reference in URL params
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const sessionId = params.get('session');
        const activity = params.get('activity');
        const patientId = params.get('patientId');

        if (sessionId) {
            fetchSession(sessionId);
        }
        if (activity) {
            setActivityId(activity);
        }
        if (patientId) {
            setSettings(s => ({ ...s, patientId }));
        }
    }, []);

    const fetchSession = async (sessionId: string) => {
        try {
            const response = await fetch(`${API_URL}/sessions/${sessionId}`);
            if (!response.ok) throw new Error('Session not found');

            const session = await response.json();
            setSettings({
                sessionId: session.id,
                patientId: session.patientId,
                distance: session.settings?.distance || 'near',
                optotypeSize: session.settings?.optotypeSize || 0.3,
                maxTrials: session.settings?.maxTrials || 5,
                maxLevels: session.settings?.maxLevels || 8,
                testType: session.settings?.testType || 'both',
                maxPrismDiopters: session.settings?.maxPrismDiopters || 45,
            });
            setActivityId(session.activityId);
        } catch (err) {
            console.error('Failed to fetch session:', err);
        }
    };

    const openCalibration = () => {
        setPhase('calibration');
    };

    const handleCalibrationComplete = (data: GlobalCalibrationData) => {
        setGlobalCalibration(data);
        setPhase('settings');
    };

    const startActivity = () => {
        setPhase('activity');
    };

    const handleComplete = async (testResults: TestResults) => {
        setResults(testResults);
        setPhase('results');

        // Submit to API if we have a sessionId
        if (settings.sessionId) {
            setIsSubmitting(true);
            try {
                const response = await fetch(`${API_URL}/sessions/${settings.sessionId}/results`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        requestId: `result-${Date.now()}`,
                        results: testResults,
                    }),
                });

                if (!response.ok) {
                    console.error('Failed to submit results');
                }
            } catch (err) {
                console.error('Error submitting results:', err);
            } finally {
                setIsSubmitting(false);
            }
        }
    };

    const handleError = (errorMessage: string) => {
        setError(errorMessage);
        setPhase('error');
    };

    const resetTest = () => {
        setPhase('settings');
        setResults(null);
        setError(null);
    };

    // Render activity component based on activityId
    const renderActivity = () => {
        switch (activityId) {
            case 'heterophoria':
                return (
                    <HeterophoriaTest
                        settings={settings}
                        onComplete={handleComplete}
                        onError={handleError}
                    />
                );
            case 'stereopsis-distance':
                return (
                    <StereopsisDistance
                        patientId={settings.patientId}
                        onComplete={(results) => {
                            // Convert to common format
                            handleComplete({
                                activityId: 'stereopsis-distance',
                                score: results.qualityScore,
                                duration: results.durationSeconds,
                                thresholdArcsec: results.thresholdArcsec,
                                ...results,
                            });
                        }}
                        onCancel={() => setPhase('settings')}
                    />
                );
            case 'stereopsis-near':
                return (
                    <StereopsisTest
                        settings={settings}
                        onComplete={handleComplete}
                        onError={handleError}
                    />
                );
            case 'vergence-convergence':
                return (
                    <VergenceTest
                        settings={{ ...settings, testType: 'convergence' }}
                        onComplete={handleComplete}
                        onError={handleError}
                    />
                );
            case 'vergence-divergence':
                return (
                    <VergenceTest
                        settings={{ ...settings, testType: 'divergence' }}
                        onComplete={handleComplete}
                        onError={handleError}
                    />
                );
            default:
                return <div>Unknown activity: {activityId}</div>;
        }
    };

    // Render Global Calibration
    if (phase === 'calibration') {
        return (
            <GlobalCalibration
                onComplete={handleCalibrationComplete}
                onCancel={() => setPhase('settings')}
            />
        );
    }

    // Render based on phase
    if (phase === 'activity') {
        return (
            <div className="app fullscreen">
                {renderActivity()}
            </div>
        );
    }

    return (
        <div className="app">
            <header className="app-header">
                <h1>🔬 BYNOCS Activity Player</h1>
                <p>Diagnostic & Therapy Activities</p>
            </header>

            <main className="app-main">
                {phase === 'settings' && (
                    <div className="settings-panel">
                        <h2>Activity Settings</h2>

                        {/* Global Calibration Status */}
                        <div className="calibration-status">
                            {globalCalibration ? (
                                <div className="calibrated">
                                    <span className="status-icon">✓</span>
                                    <span>Calibrated on {new Date(globalCalibration.calibratedAt).toLocaleDateString()}</span>
                                    <button className="btn-link" onClick={openCalibration}>Recalibrate</button>
                                </div>
                            ) : (
                                <div className="not-calibrated">
                                    <span className="status-icon">⚠</span>
                                    <span>Device not calibrated</span>
                                    <button className="btn-primary-small" onClick={openCalibration}>
                                        Calibrate Now
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="setting-group">
                            <label>Activity Type</label>
                            <select value={activityId} onChange={e => setActivityId(e.target.value)}>
                                {ACTIVITIES.map(a => (
                                    <option key={a.id} value={a.id}>{a.name}</option>
                                ))}
                            </select>
                            <small className="hint">
                                {ACTIVITIES.find(a => a.id === activityId)?.description}
                            </small>
                        </div>

                        <div className="setting-group">
                            <label>Testing Distance</label>
                            <select
                                value={settings.distance}
                                onChange={e => setSettings(s => ({ ...s, distance: e.target.value as 'near' | 'far' }))}
                            >
                                <option value="near">Near (40 cm)</option>
                                <option value="far">Far (6 m)</option>
                            </select>
                        </div>

                        {activityId === 'heterophoria' && (
                            <div className="setting-group">
                                <label>Number of Trials</label>
                                <input
                                    type="number"
                                    min="3"
                                    max="10"
                                    value={settings.maxTrials}
                                    onChange={e => setSettings(s => ({ ...s, maxTrials: parseInt(e.target.value) }))}
                                />
                            </div>
                        )}

                        {activityId === 'stereopsis' && (
                            <div className="setting-group">
                                <label>Maximum Levels</label>
                                <input
                                    type="number"
                                    min="4"
                                    max="8"
                                    value={settings.maxLevels}
                                    onChange={e => setSettings(s => ({ ...s, maxLevels: parseInt(e.target.value) }))}
                                />
                            </div>
                        )}

                        {activityId === 'vergence' && (
                            <div className="setting-group">
                                <label>Test Type</label>
                                <select
                                    value={settings.testType}
                                    onChange={e => setSettings(s => ({ ...s, testType: e.target.value as 'convergence' | 'divergence' | 'both' }))}
                                >
                                    <option value="convergence">Convergence Only</option>
                                    <option value="divergence">Divergence Only</option>
                                    <option value="both">Both</option>
                                </select>
                            </div>
                        )}

                        <button className="start-button" onClick={startActivity}>
                            Start Activity
                        </button>

                        <p className="hint">
                            Press <kbd>F11</kbd> for fullscreen mode before starting
                        </p>
                    </div>
                )}

                {phase === 'results' && results && (
                    <div className="results-panel">
                        <h2>✅ Test Complete</h2>

                        <div className="result-card">
                            <div className="result-score">
                                <span className="score-value">{results.score}</span>
                                <span className="score-label">Score</span>
                            </div>

                            <div className="result-activity">
                                <span className="activity-badge">{activityId.toUpperCase()}</span>
                            </div>
                        </div>

                        <div className="result-details">
                            <div className="detail-row">
                                <span>Duration:</span>
                                <span>{Math.round(results.duration)}s</span>
                            </div>

                            {/* Activity-specific results */}
                            {activityId === 'heterophoria' && (
                                <>
                                    <div className="detail-row">
                                        <span>Horizontal Deviation:</span>
                                        <span>{(results as any).horizontalDeviation} Δ</span>
                                    </div>
                                    <div className="detail-row">
                                        <span>Vertical Deviation:</span>
                                        <span>{(results as any).verticalDeviation} Δ</span>
                                    </div>
                                    <div className="detail-row">
                                        <span>Diagnosis:</span>
                                        <span>{(results as any).diagnosis}</span>
                                    </div>
                                </>
                            )}

                            {activityId === 'stereopsis' && (
                                <>
                                    <div className="detail-row">
                                        <span>Threshold:</span>
                                        <span>{(results as any).threshold} arcsec</span>
                                    </div>
                                    <div className="detail-row">
                                        <span>Levels Completed:</span>
                                        <span>{(results as any).levelsCompleted}</span>
                                    </div>
                                </>
                            )}

                            {activityId === 'vergence' && (
                                <>
                                    <div className="detail-row">
                                        <span>Convergence Break:</span>
                                        <span>{(results as any).convergenceBreak} Δ</span>
                                    </div>
                                    <div className="detail-row">
                                        <span>Divergence Break:</span>
                                        <span>{(results as any).divergenceBreak} Δ</span>
                                    </div>
                                </>
                            )}
                        </div>

                        {isSubmitting && (
                            <p className="submitting">Saving results to server...</p>
                        )}

                        <button className="start-button" onClick={resetTest}>
                            Run Another Test
                        </button>
                    </div>
                )}

                {phase === 'error' && (
                    <div className="error-panel">
                        <h2>❌ Error</h2>
                        <p>{error}</p>
                        <button className="start-button" onClick={resetTest}>
                            Try Again
                        </button>
                    </div>
                )}
            </main>

            <footer className="app-footer">
                <p>BYNOCS Clone - Canvas Activity Player</p>
            </footer>
        </div>
    );
}

export default App;
