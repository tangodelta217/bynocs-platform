/**
 * BYNOCS Clone - Activity Shell Component
 * Main container for activity lifecycle: Settings → Activity → Results
 */

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useActivityStore } from '../store/activityStore';
import { useCalibrationStore } from '../store/calibrationStore';
import { SettingsScreen } from './SettingsScreen';
import { ActivityContainer } from './ActivityContainer';
import { ResultsScreen } from './ResultsScreen';
import { LoadingScreen } from './LoadingScreen';
import { BrowserWarning } from './BrowserWarning';
import { HelpModal } from './HelpModal';

type ActivityPhase = 'loading' | 'settings' | 'activity' | 'results';

export function ActivityShell() {
    const { t } = useTranslation();
    const [searchParams] = useSearchParams();

    const [phase, setPhase] = useState<ActivityPhase>('loading');
    const [showHelp, setShowHelp] = useState(false);
    const [showBrowserWarning, setShowBrowserWarning] = useState(false);

    const {
        activityId,
        activityConfig,
        settings,
        result,
        initialize,
        setSettings,
        setResult,
    } = useActivityStore();

    const { loadCalibration } = useCalibrationStore();

    // Parse query parameters
    useEffect(() => {
        const params = {
            activityId: searchParams.get('activityId') || searchParams.get('activity'),
            patientId: searchParams.get('patientId') || searchParams.get('patient'),
            sessionId: searchParams.get('sessionId') || searchParams.get('session'),
            runId: searchParams.get('runId') || searchParams.get('run'),
            token: searchParams.get('token'),
            locale: searchParams.get('locale') || searchParams.get('lang') || 'en-US',
        };

        if (params.activityId) {
            initializeActivity(params);
        }
    }, [searchParams]);

    async function initializeActivity(params: Record<string, string | null>) {
        try {
            // Load calibration data
            await loadCalibration();

            // Initialize activity store with params
            await initialize({
                activityId: params.activityId!,
                patientId: params.patientId || undefined,
                sessionId: params.sessionId || undefined,
                runId: params.runId || undefined,
                token: params.token || undefined,
                locale: params.locale || 'en-US',
            });

            // Check browser compatibility
            if (!checkBrowserCompatibility()) {
                setShowBrowserWarning(true);
            }

            setPhase('settings');
        } catch (error) {
            console.error('Failed to initialize activity:', error);
        }
    }

    function checkBrowserCompatibility(): boolean {
        // Check for required features
        const hasWebGL = (() => {
            try {
                const canvas = document.createElement('canvas');
                return !!(canvas.getContext('webgl') || canvas.getContext('webgl2'));
            } catch {
                return false;
            }
        })();

        const isChrome = /Chrome/.test(navigator.userAgent);
        const isFirefox = /Firefox/.test(navigator.userAgent);
        const isEdge = /Edg/.test(navigator.userAgent);

        return hasWebGL && (isChrome || isFirefox || isEdge);
    }

    function handleSettingsConfirm(newSettings: Record<string, unknown>) {
        setSettings(newSettings);
        setPhase('activity');
    }

    function handleActivityComplete(activityResult: Record<string, unknown>) {
        setResult(activityResult);
        setPhase('results');
    }

    function handleResultsClose() {
        // Close window or navigate back
        if (window.opener) {
            window.close();
        } else {
            window.history.back();
        }
    }

    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }

    return (
        <div className="activity-shell">
            {/* Header */}
            <header className="activity-header">
                <div className="header-left">
                    <img src="/assets/logo.svg" alt="BYNOCS" className="logo" />
                    {activityConfig && (
                        <h1 className="activity-title">{t(`activities.${activityId}.name`)}</h1>
                    )}
                </div>
                <div className="header-right">
                    <button className="icon-btn" onClick={() => setShowHelp(true)} title={t('player.help')}>
                        <span className="icon">?</span>
                    </button>
                    <button className="icon-btn" onClick={toggleFullscreen} title={t('player.fullscreen')}>
                        <span className="icon">⛶</span>
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="activity-content">
                {phase === 'loading' && <LoadingScreen />}

                {phase === 'settings' && activityConfig && (
                    <SettingsScreen
                        activityId={activityId!}
                        settingsSchema={activityConfig.settingsSchema}
                        defaultSettings={activityConfig.defaultSettings}
                        onConfirm={handleSettingsConfirm}
                    />
                )}

                {phase === 'activity' && (
                    <ActivityContainer
                        activityId={activityId!}
                        settings={settings}
                        onComplete={handleActivityComplete}
                    />
                )}

                {phase === 'results' && result && (
                    <ResultsScreen
                        activityId={activityId!}
                        result={result}
                        onClose={handleResultsClose}
                    />
                )}
            </main>

            {/* Modals */}
            {showBrowserWarning && (
                <BrowserWarning onDismiss={() => setShowBrowserWarning(false)} />
            )}

            {showHelp && (
                <HelpModal
                    activityId={activityId}
                    onClose={() => setShowHelp(false)}
                />
            )}
        </div>
    );
}
