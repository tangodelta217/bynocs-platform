/**
 * BYNOCS Clone - Unity WebGL Bridge
 * JavaScript side of Unity↔Web communication
 * 
 * Protocol:
 * - Web → Unity: unityInstance.SendMessage(objectName, methodName, value)
 * - Unity → Web: window.unityBridge.onMessage(type, payload)
 */

// Types for TypeScript
export interface UnitySettings {
    sessionId: string;
    activityId: string;
    patientId: string;
    settings: Record<string, unknown>;
}

export interface UnityResults {
    score: number;
    duration: number;
    measurements: Record<string, unknown>;
    rawData?: unknown[];
}

export type UnityMessageType =
    | 'READY'
    | 'STARTED'
    | 'PROGRESS'
    | 'COMPLETED'
    | 'ERROR'
    | 'LOG';

export interface UnityMessage {
    type: UnityMessageType;
    payload: unknown;
    timestamp: number;
}

type MessageHandler = (message: UnityMessage) => void;

class UnityBridge {
    private unityInstance: any = null;
    private handlers: Map<UnityMessageType, MessageHandler[]> = new Map();
    private isReady = false;
    private pendingSettings: UnitySettings | null = null;

    /**
     * Register the Unity instance (called after WebGL loads)
     */
    registerInstance(instance: any): void {
        this.unityInstance = instance;
        console.log('[UnityBridge] Unity instance registered');

        // If we had pending settings, send them now
        if (this.pendingSettings) {
            this.sendSettings(this.pendingSettings);
            this.pendingSettings = null;
        }
    }

    /**
     * Called by Unity when it's ready to receive messages
     */
    onUnityReady(): void {
        this.isReady = true;
        console.log('[UnityBridge] Unity signaled READY');
        this.emit({ type: 'READY', payload: null, timestamp: Date.now() });
    }

    /**
     * Called by Unity to send messages to web
     * This is the main entry point from Unity's JSLib
     */
    onMessage(type: string, payloadJson: string): void {
        try {
            const payload = payloadJson ? JSON.parse(payloadJson) : null;
            const message: UnityMessage = {
                type: type as UnityMessageType,
                payload,
                timestamp: Date.now(),
            };

            console.log('[UnityBridge] Received from Unity:', message);
            this.emit(message);
        } catch (error) {
            console.error('[UnityBridge] Failed to parse Unity message:', error);
        }
    }

    /**
     * Subscribe to Unity messages
     */
    on(type: UnityMessageType, handler: MessageHandler): () => void {
        if (!this.handlers.has(type)) {
            this.handlers.set(type, []);
        }
        this.handlers.get(type)!.push(handler);

        // Return unsubscribe function
        return () => {
            const handlers = this.handlers.get(type);
            if (handlers) {
                const index = handlers.indexOf(handler);
                if (index > -1) handlers.splice(index, 1);
            }
        };
    }

    /**
     * Send settings to Unity to initialize activity
     */
    sendSettings(settings: UnitySettings): void {
        if (!this.unityInstance) {
            console.log('[UnityBridge] Unity not ready, queuing settings');
            this.pendingSettings = settings;
            return;
        }

        const json = JSON.stringify(settings);
        console.log('[UnityBridge] Sending settings to Unity:', settings);
        this.unityInstance.SendMessage('GameManager', 'InitializeFromWeb', json);
    }

    /**
     * Tell Unity to start the activity
     */
    startActivity(): void {
        if (!this.unityInstance) {
            console.error('[UnityBridge] Cannot start: Unity not loaded');
            return;
        }

        console.log('[UnityBridge] Starting activity');
        this.unityInstance.SendMessage('GameManager', 'StartActivity', '');
    }

    /**
     * Tell Unity to pause
     */
    pauseActivity(): void {
        if (this.unityInstance) {
            this.unityInstance.SendMessage('GameManager', 'PauseActivity', '');
        }
    }

    /**
     * Tell Unity to resume
     */
    resumeActivity(): void {
        if (this.unityInstance) {
            this.unityInstance.SendMessage('GameManager', 'ResumeActivity', '');
        }
    }

    /**
     * Tell Unity to abort
     */
    abortActivity(): void {
        if (this.unityInstance) {
            this.unityInstance.SendMessage('GameManager', 'AbortActivity', '');
        }
    }

    /**
     * Check if Unity is loaded and ready
     */
    getIsReady(): boolean {
        return this.isReady && this.unityInstance !== null;
    }

    private emit(message: UnityMessage): void {
        const handlers = this.handlers.get(message.type) || [];
        handlers.forEach(handler => {
            try {
                handler(message);
            } catch (error) {
                console.error('[UnityBridge] Handler error:', error);
            }
        });

        // Also emit to 'all' handlers
        const allHandlers = this.handlers.get('LOG') || [];
        if (message.type !== 'LOG') {
            allHandlers.forEach(handler => handler(message));
        }
    }
}

// Global singleton
export const unityBridge = new UnityBridge();

// Expose to window for Unity's JSLib to call
if (typeof window !== 'undefined') {
    (window as any).unityBridge = unityBridge;
}
