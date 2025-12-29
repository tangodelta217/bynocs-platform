/**
 * BYNOCS Clone - WebGL Bridge C# Interface
 * C# wrapper for calling JavaScript functions from Unity WebGL
 * 
 * Place this file in: Assets/Scripts/Bridge/WebGLBridge.cs
 */

using System;
using System.Runtime.InteropServices;
using UnityEngine;

namespace BYNOCS.Bridge
{
    /// <summary>
    /// Message types for Unity↔Web communication
    /// </summary>
    public enum BridgeMessageType
    {
        READY,
        STARTED,
        PROGRESS,
        COMPLETED,
        ERROR,
        LOG
    }

    /// <summary>
    /// Static class providing JavaScript interop for WebGL builds
    /// </summary>
    public static class WebGLBridge
    {
        #region DllImports (JavaScript functions from bridge.jslib)

#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")]
        private static extern void BridgeReady();

        [DllImport("__Internal")]
        private static extern void BridgeSendMessage(string type, string payload);

        [DllImport("__Internal")]
        private static extern void BridgeLog(string message);

        [DllImport("__Internal")]
        private static extern void BridgeLogWarning(string message);

        [DllImport("__Internal")]
        private static extern void BridgeLogError(string message);

        [DllImport("__Internal")]
        private static extern void BridgeRequestFullscreen();

        [DllImport("__Internal")]
        private static extern void BridgeExitFullscreen();

        [DllImport("__Internal")]
        private static extern double BridgeGetTimestamp();

        [DllImport("__Internal")]
        private static extern int BridgeStoreData(string key, string value);

        [DllImport("__Internal")]
        private static extern string BridgeRetrieveData(string key);
#endif

        #endregion

        #region Public API

        /// <summary>
        /// Signal to web that Unity is ready to receive messages
        /// </summary>
        public static void SignalReady()
        {
#if UNITY_WEBGL && !UNITY_EDITOR
            BridgeReady();
#else
            Debug.Log("[Bridge] Ready (editor mode)");
#endif
        }

        /// <summary>
        /// Send a typed message to the web application
        /// </summary>
        public static void SendMessage(BridgeMessageType type, object payload = null)
        {
            string payloadJson = payload != null ? JsonUtility.ToJson(payload) : "{}";
            
#if UNITY_WEBGL && !UNITY_EDITOR
            BridgeSendMessage(type.ToString(), payloadJson);
#else
            Debug.Log($"[Bridge] {type}: {payloadJson}");
#endif
        }

        /// <summary>
        /// Send activity started notification
        /// </summary>
        public static void NotifyStarted()
        {
            SendMessage(BridgeMessageType.STARTED);
        }

        /// <summary>
        /// Send progress update (0-100)
        /// </summary>
        public static void NotifyProgress(float progress)
        {
            SendMessage(BridgeMessageType.PROGRESS, new ProgressPayload { progress = progress });
        }

        /// <summary>
        /// Send completion with results
        /// </summary>
        public static void NotifyCompleted(object results)
        {
            SendMessage(BridgeMessageType.COMPLETED, results);
        }

        /// <summary>
        /// Send error notification
        /// </summary>
        public static void NotifyError(string message)
        {
            SendMessage(BridgeMessageType.ERROR, new ErrorPayload { message = message });
        }

        /// <summary>
        /// Log to browser console
        /// </summary>
        public static void Log(string message)
        {
#if UNITY_WEBGL && !UNITY_EDITOR
            BridgeLog(message);
#else
            Debug.Log($"[Bridge] {message}");
#endif
        }

        /// <summary>
        /// Log warning to browser console
        /// </summary>
        public static void LogWarning(string message)
        {
#if UNITY_WEBGL && !UNITY_EDITOR
            BridgeLogWarning(message);
#else
            Debug.LogWarning($"[Bridge] {message}");
#endif
        }

        /// <summary>
        /// Log error to browser console
        /// </summary>
        public static void LogError(string message)
        {
#if UNITY_WEBGL && !UNITY_EDITOR
            BridgeLogError(message);
#else
            Debug.LogError($"[Bridge] {message}");
#endif
        }

        /// <summary>
        /// Request fullscreen mode
        /// </summary>
        public static void RequestFullscreen()
        {
#if UNITY_WEBGL && !UNITY_EDITOR
            BridgeRequestFullscreen();
#else
            Debug.Log("[Bridge] Fullscreen requested (editor mode)");
#endif
        }

        /// <summary>
        /// Exit fullscreen mode
        /// </summary>
        public static void ExitFullscreen()
        {
#if UNITY_WEBGL && !UNITY_EDITOR
            BridgeExitFullscreen();
#endif
        }

        /// <summary>
        /// Get current timestamp in milliseconds
        /// </summary>
        public static double GetTimestamp()
        {
#if UNITY_WEBGL && !UNITY_EDITOR
            return BridgeGetTimestamp();
#else
            return DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
#endif
        }

        /// <summary>
        /// Store data persistently (localStorage in WebGL)
        /// </summary>
        public static bool StoreData(string key, string value)
        {
#if UNITY_WEBGL && !UNITY_EDITOR
            return BridgeStoreData(key, value) == 1;
#else
            PlayerPrefs.SetString(key, value);
            PlayerPrefs.Save();
            return true;
#endif
        }

        /// <summary>
        /// Retrieve stored data
        /// </summary>
        public static string RetrieveData(string key)
        {
#if UNITY_WEBGL && !UNITY_EDITOR
            return BridgeRetrieveData(key) ?? "";
#else
            return PlayerPrefs.GetString(key, "");
#endif
        }

        #endregion

        #region Payload Classes

        [Serializable]
        private class ProgressPayload
        {
            public float progress;
        }

        [Serializable]
        private class ErrorPayload
        {
            public string message;
        }

        #endregion
    }
}
