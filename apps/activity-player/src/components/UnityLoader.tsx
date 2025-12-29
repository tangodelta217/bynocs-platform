/**
 * BYNOCS Clone - Unity Loader Component
 * React component that loads and manages Unity WebGL instance
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { unityBridge, UnitySettings, UnityMessage } from '../lib/unity-bridge';

interface UnityLoaderProps {
    activityId: string;
    settings: UnitySettings;
    onReady?: () => void;
    onStarted?: () => void;
    onProgress?: (progress: number) => void;
    onCompleted?: (results: unknown) => void;
    onError?: (error: string) => void;
}

interface LoadingState {
    isLoading: boolean;
    progress: number;
    error: string | null;
}

// Base path for Unity WebGL builds
const UNITY_BASE_PATH = '/unity';

export const UnityLoader: React.FC<UnityLoaderProps> = ({
    activityId,
    settings,
    onReady,
    onStarted,
    onProgress,
    onCompleted,
    onError,
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [loadingState, setLoadingState] = useState<LoadingState>({
        isLoading: true,
        progress: 0,
        error: null,
    });

    // Handle Unity messages
    useEffect(() => {
        const unsubReady = unityBridge.on('READY', () => {
            console.log('[UnityLoader] Unity ready, sending settings');
            unityBridge.sendSettings(settings);
            onReady?.();
        });

        const unsubStarted = unityBridge.on('STARTED', () => {
            console.log('[UnityLoader] Activity started');
            setLoadingState(s => ({ ...s, isLoading: false }));
            onStarted?.();
        });

        const unsubProgress = unityBridge.on('PROGRESS', (msg: UnityMessage) => {
            const progress = (msg.payload as { progress: number })?.progress || 0;
            onProgress?.(progress);
        });

        const unsubCompleted = unityBridge.on('COMPLETED', (msg: UnityMessage) => {
            console.log('[UnityLoader] Activity completed', msg.payload);
            onCompleted?.(msg.payload);
        });

        const unsubError = unityBridge.on('ERROR', (msg: UnityMessage) => {
            const error = (msg.payload as { message: string })?.message || 'Unknown error';
            console.error('[UnityLoader] Unity error:', error);
            setLoadingState(s => ({ ...s, error }));
            onError?.(error);
        });

        return () => {
            unsubReady();
            unsubStarted();
            unsubProgress();
            unsubCompleted();
            unsubError();
        };
    }, [settings, onReady, onStarted, onProgress, onCompleted, onError]);

    // Load Unity WebGL
    useEffect(() => {
        const loadUnity = async () => {
            try {
                const buildPath = `${UNITY_BASE_PATH}/${activityId}`;
                const loaderUrl = `${buildPath}/Build/${activityId}.loader.js`;

                // Check if Unity loader exists
                const response = await fetch(loaderUrl, { method: 'HEAD' });
                if (!response.ok) {
                    throw new Error(`Unity build not found for activity: ${activityId}`);
                }

                // Load Unity loader script
                const script = document.createElement('script');
                script.src = loaderUrl;
                script.async = true;

                script.onload = () => {
                    // createUnityInstance is provided by the loader
                    const createUnityInstance = (window as any).createUnityInstance;

                    if (!createUnityInstance || !canvasRef.current) {
                        throw new Error('Unity loader failed to initialize');
                    }

                    const config = {
                        dataUrl: `${buildPath}/Build/${activityId}.data`,
                        frameworkUrl: `${buildPath}/Build/${activityId}.framework.js`,
                        codeUrl: `${buildPath}/Build/${activityId}.wasm`,
                        streamingAssetsUrl: `${buildPath}/StreamingAssets`,
                        companyName: 'BYNOCS',
                        productName: activityId,
                        productVersion: '1.0.0',
                    };

                    createUnityInstance(canvasRef.current, config, (progress: number) => {
                        setLoadingState(s => ({ ...s, progress: progress * 100 }));
                    }).then((unityInstance: any) => {
                        console.log('[UnityLoader] Unity instance created');
                        unityBridge.registerInstance(unityInstance);
                    }).catch((error: Error) => {
                        console.error('[UnityLoader] Unity load error:', error);
                        setLoadingState(s => ({
                            ...s,
                            isLoading: false,
                            error: error.message
                        }));
                        onError?.(error.message);
                    });
                };

                script.onerror = () => {
                    const error = `Failed to load Unity loader for ${activityId}`;
                    setLoadingState(s => ({ ...s, isLoading: false, error }));
                    onError?.(error);
                };

                document.body.appendChild(script);

            } catch (error) {
                const message = error instanceof Error ? error.message : 'Failed to load Unity';
                console.error('[UnityLoader] Error:', message);
                setLoadingState(s => ({ ...s, isLoading: false, error: message }));
                onError?.(message);
            }
        };

        loadUnity();
    }, [activityId, onError]);

    // Render
    if (loadingState.error) {
        return (
            <div className="unity-error">
                <div className="unity-error-icon">⚠️</div>
                <h3>Activity Load Error</h3>
                <p>{loadingState.error}</p>
                <p className="unity-error-hint">
                    Unity WebGL build not found. This activity requires a compiled Unity build at:
                    <code>/public/unity/{activityId}/</code>
                </p>
            </div>
        );
    }

    return (
        <div className="unity-container">
            {loadingState.isLoading && (
                <div className="unity-loading">
                    <div className="unity-loading-spinner"></div>
                    <div className="unity-loading-text">
                        Loading {activityId}... {Math.round(loadingState.progress)}%
                    </div>
                    <div className="unity-loading-bar">
                        <div
                            className="unity-loading-bar-fill"
                            style={{ width: `${loadingState.progress}%` }}
                        />
                    </div>
                </div>
            )}
            <canvas
                ref={canvasRef}
                id="unity-canvas"
                className="unity-canvas"
                style={{
                    width: '100%',
                    height: '100%',
                    display: loadingState.isLoading ? 'none' : 'block'
                }}
            />
        </div>
    );
};

export default UnityLoader;
