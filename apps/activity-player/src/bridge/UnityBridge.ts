/**
 * BYNOCS Clone - Unity Bridge
 * JavaScript ↔ Unity WebGL communication layer
 */

export interface UnityMessage {
    type: string;
    payload?: Record<string, unknown>;
}

export interface UnityBridgeConfig {
    containerId: string;
    activityId: string;
    buildUrl: string;
    onProgress?: (progress: number) => void;
    onReady?: () => void;
    onMessage?: (message: UnityMessage) => void;
    onError?: (error: Error) => void;
}

declare global {
    interface Window {
        unityInstance: UnityInstance | null;
        onUnityMessage: (messageJson: string) => void;
        createUnityInstance: (
            canvas: HTMLCanvasElement,
            config: UnityConfig,
            onProgress: (progress: number) => void,
        ) => Promise<UnityInstance>;
    }
}

interface UnityInstance {
    SendMessage: (objectName: string, methodName: string, value?: string) => void;
    Quit: () => Promise<void>;
}

interface UnityConfig {
    dataUrl: string;
    frameworkUrl: string;
    codeUrl: string;
    streamingAssetsUrl: string;
    companyName: string;
    productName: string;
    productVersion: string;
}

export class UnityBridge {
    private config: UnityBridgeConfig;
    private unityInstance: UnityInstance | null = null;
    private isLoaded = false;

    constructor(config: UnityBridgeConfig) {
        this.config = config;

        // Set up global message handler for Unity → JS communication
        window.onUnityMessage = this.handleUnityMessage.bind(this);
    }

    async load(): Promise<void> {
        if (this.isLoaded) return;

        try {
            // Load Unity loader script
            await this.loadScript(`${this.config.buildUrl}/Build/${this.config.activityId}.loader.js`);

            const canvas = document.getElementById('unity-canvas') as HTMLCanvasElement;
            if (!canvas) {
                throw new Error('Unity canvas element not found');
            }

            // Configure Unity build paths
            const unityConfig: UnityConfig = {
                dataUrl: `${this.config.buildUrl}/Build/${this.config.activityId}.data`,
                frameworkUrl: `${this.config.buildUrl}/Build/${this.config.activityId}.framework.js`,
                codeUrl: `${this.config.buildUrl}/Build/${this.config.activityId}.wasm`,
                streamingAssetsUrl: `${this.config.buildUrl}/StreamingAssets`,
                companyName: 'BYNOCS',
                productName: this.config.activityId,
                productVersion: '1.0',
            };

            // Create Unity instance
            this.unityInstance = await window.createUnityInstance(
                canvas,
                unityConfig,
                (progress) => {
                    this.config.onProgress?.(progress);
                },
            );

            window.unityInstance = this.unityInstance;
            this.isLoaded = true;
            this.config.onReady?.();
        } catch (error) {
            this.config.onError?.(error as Error);
        }
    }

    /**
     * Send message from JavaScript to Unity
     */
    sendMessage(objectName: string, methodName: string, value?: unknown): void {
        if (!this.unityInstance) {
            console.warn('Unity instance not loaded');
            return;
        }

        const valueStr = value !== undefined ? JSON.stringify(value) : undefined;
        this.unityInstance.SendMessage(objectName, methodName, valueStr);
    }

    /**
     * Handle message from Unity to JavaScript
     */
    private handleUnityMessage(messageJson: string): void {
        try {
            const message: UnityMessage = JSON.parse(messageJson);
            this.config.onMessage?.(message);
        } catch (error) {
            console.error('Failed to parse Unity message:', error);
        }
    }

    async unload(): Promise<void> {
        if (this.unityInstance) {
            await this.unityInstance.Quit();
            this.unityInstance = null;
            window.unityInstance = null;
            this.isLoaded = false;
        }
    }

    private loadScript(src: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
            document.body.appendChild(script);
        });
    }
}

/**
 * Unity C# side should call this to send messages to JavaScript:
 * 
 * [DllImport("__Internal")]
 * private static extern void SendMessageToJS(string messageJson);
 * 
 * public void SendToJS(string type, object payload) {
 *     var message = new { type, payload };
 *     var json = JsonConvert.SerializeObject(message);
 *     #if UNITY_WEBGL && !UNITY_EDITOR
 *     SendMessageToJS(json);
 *     #endif
 * }
 * 
 * And in jslib:
 * mergeInto(LibraryManager.library, {
 *     SendMessageToJS: function(messagePtr) {
 *         var message = UTF8ToString(messagePtr);
 *         if (window.onUnityMessage) {
 *             window.onUnityMessage(message);
 *         }
 *     }
 * });
 */
