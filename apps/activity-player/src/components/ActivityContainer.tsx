/**
 * BYNOCS Clone - Activity Container Component
 * Hosts Unity WebGL instance and manages communication bridge
 */

import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { UnityBridge, UnityMessage } from '../bridge/UnityBridge';
import { useActivityStore } from '../store/activityStore';

interface ActivityContainerProps {
    activityId: string;
    settings: Record<string, unknown>;
    onComplete: (result: Record<string, unknown>) => void;
}

export function ActivityContainer({
    activityId,
    settings,
    onComplete,
}: ActivityContainerProps) {
    const { t } = useTranslation();
    const containerRef = useRef<HTMLDivElement>(null);
    const unityBridgeRef = useRef<UnityBridge | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [loadProgress, setLoadProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);

    const { patientId, runId, sessionId } = useActivityStore();

    useEffect(() => {
        if (!containerRef.current) return;

        // Initialize Unity bridge
        const bridge = new UnityBridge({
            containerId: 'unity-container',
            activityId,
            buildUrl: `/unity-builds/${activityId}`,
            onProgress: setLoadProgress,
            onReady: handleUnityReady,
            onMessage: handleUnityMessage,
            onError: handleUnityError,
        });

        unityBridgeRef.current = bridge;
        bridge.load();

        return () => {
            bridge.unload();
        };
    }, [activityId]);

    function handleUnityReady() {
        setIsLoading(false);

        // Send settings to Unity
        unityBridgeRef.current?.sendMessage('GameManager', 'Initialize', {
            settings,
            patientId,
            runId,
            sessionId,
            locale: 'en-US',
        });
    }

    function handleUnityMessage(message: UnityMessage) {
        switch (message.type) {
            case 'activity_complete':
                onComplete(message.payload as Record<string, unknown>);
                break;

            case 'activity_progress':
                // Handle progress updates
                break;

            case 'request_calibration':
                // Send calibration data
                unityBridgeRef.current?.sendMessage('CalibrationManager', 'SetCalibration',
                    settings.calibration
                );
                break;

            case 'error':
                setError(message.payload?.message || 'Unknown error in activity');
                break;

            default:
                console.log('Unity message:', message);
        }
    }

    function handleUnityError(err: Error) {
        setError(err.message);
        setIsLoading(false);
    }

    function handleRetry() {
        setError(null);
        setIsLoading(true);
        unityBridgeRef.current?.load();
    }

    return (
        <div className="activity-container" ref={containerRef}>
            {/* Loading Overlay */}
            {isLoading && (
                <div className="loading-overlay">
                    <div className="loading-content">
                        <div className="loading-spinner"></div>
                        <p className="loading-text">{t('player.loading')}</p>
                        <div className="progress-bar">
                            <div
                                className="progress-fill"
                                style={{ width: `${loadProgress * 100}%` }}
                            ></div>
                        </div>
                        <span className="progress-text">{Math.round(loadProgress * 100)}%</span>
                    </div>
                </div>
            )}

            {/* Error Overlay */}
            {error && (
                <div className="error-overlay">
                    <div className="error-content">
                        <span className="error-icon">⚠️</span>
                        <h3>{t('player.error.title')}</h3>
                        <p>{error}</p>
                        <button className="btn btn-primary" onClick={handleRetry}>
                            {t('player.error.retry')}
                        </button>
                    </div>
                </div>
            )}

            {/* Unity Container */}
            <div id="unity-container" className="unity-canvas-container">
                <canvas id="unity-canvas"></canvas>
            </div>
        </div>
    );
}
