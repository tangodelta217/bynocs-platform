/**
 * BYNOCS Clone - Unity WebGL JavaScript Library Plugin
 * This file is compiled into the Unity WebGL build and provides
 * the JavaScript interop layer for Unity↔Web communication.
 * 
 * Place this file in: Assets/Plugins/WebGL/bridge.jslib
 */

mergeInto(LibraryManager.library, {
    
    /**
     * Signal to web that Unity is ready to receive messages
     */
    BridgeReady: function() {
        if (window.unityBridge) {
            window.unityBridge.onUnityReady();
        } else {
            console.warn('[Unity] unityBridge not found on window');
        }
    },

    /**
     * Send a message from Unity to web
     * @param typePtr - Pointer to message type string
     * @param payloadPtr - Pointer to JSON payload string
     */
    BridgeSendMessage: function(typePtr, payloadPtr) {
        var type = UTF8ToString(typePtr);
        var payload = UTF8ToString(payloadPtr);
        
        if (window.unityBridge) {
            window.unityBridge.onMessage(type, payload);
        } else {
            console.warn('[Unity] unityBridge not found, message lost:', type);
        }
    },

    /**
     * Log message to browser console (for debugging)
     * @param messagePtr - Pointer to message string
     */
    BridgeLog: function(messagePtr) {
        var message = UTF8ToString(messagePtr);
        console.log('[Unity]', message);
    },

    /**
     * Log warning to browser console
     * @param messagePtr - Pointer to message string
     */
    BridgeLogWarning: function(messagePtr) {
        var message = UTF8ToString(messagePtr);
        console.warn('[Unity]', message);
    },

    /**
     * Log error to browser console
     * @param messagePtr - Pointer to message string
     */
    BridgeLogError: function(messagePtr) {
        var message = UTF8ToString(messagePtr);
        console.error('[Unity]', message);
    },

    /**
     * Request fullscreen mode
     */
    BridgeRequestFullscreen: function() {
        var canvas = document.getElementById('unity-canvas');
        if (canvas && canvas.requestFullscreen) {
            canvas.requestFullscreen();
        }
    },

    /**
     * Exit fullscreen mode
     */
    BridgeExitFullscreen: function() {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    },

    /**
     * Get current timestamp (for accurate timing across platforms)
     */
    BridgeGetTimestamp: function() {
        return Date.now();
    },

    /**
     * Store data in localStorage
     * @param keyPtr - Pointer to key string
     * @param valuePtr - Pointer to value string
     */
    BridgeStoreData: function(keyPtr, valuePtr) {
        var key = UTF8ToString(keyPtr);
        var value = UTF8ToString(valuePtr);
        try {
            localStorage.setItem('bynocs_' + key, value);
            return 1; // success
        } catch (e) {
            console.error('[Unity] Failed to store data:', e);
            return 0; // failure
        }
    },

    /**
     * Retrieve data from localStorage
     * @param keyPtr - Pointer to key string
     * @returns Pointer to value string (must be freed by caller)
     */
    BridgeRetrieveData: function(keyPtr) {
        var key = UTF8ToString(keyPtr);
        try {
            var value = localStorage.getItem('bynocs_' + key) || '';
            var bufferSize = lengthBytesUTF8(value) + 1;
            var buffer = _malloc(bufferSize);
            stringToUTF8(value, buffer, bufferSize);
            return buffer;
        } catch (e) {
            console.error('[Unity] Failed to retrieve data:', e);
            return null;
        }
    }
});
