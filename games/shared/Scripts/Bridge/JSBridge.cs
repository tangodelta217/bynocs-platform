/**
 * BYNOCS Clone - JS Bridge Plugin
 * Unity-side bridge for communicating with JavaScript host
 */

using System;
using System.Runtime.InteropServices;
using UnityEngine;

namespace BYNOCS.Bridge
{
    /// <summary>
    /// Bridge for Unity ↔ JavaScript communication in WebGL builds
    /// </summary>
    public class JSBridge : MonoBehaviour
    {
        private static JSBridge _instance;
        public static JSBridge Instance
        {
            get
            {
                if (_instance == null)
                {
                    var go = new GameObject("JSBridge");
                    _instance = go.AddComponent<JSBridge>();
                    DontDestroyOnLoad(go);
                }
                return _instance;
            }
        }

        // Events for receiving messages from JavaScript
        public event Action<string> OnSettingsReceived;
        public event Action<string> OnCalibrationReceived;
        public event Action OnActivityStarted;
        public event Action OnActivityPaused;
        public event Action OnActivityResumed;
        public event Action OnActivityCancelled;

        #if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")]
        private static extern void SendMessageToJS(string messageJson);
        #endif

        /// <summary>
        /// Send a typed message to JavaScript host
        /// </summary>
        public void SendToJS(string type, object payload = null)
        {
            var message = new JSMessage
            {
                type = type,
                payload = payload != null ? JsonUtility.ToJson(payload) : null
            };
            
            string json = JsonUtility.ToJson(message);
            
            #if UNITY_WEBGL && !UNITY_EDITOR
            SendMessageToJS(json);
            #else
            Debug.Log($"[JSBridge] Would send to JS: {json}");
            #endif
        }

        /// <summary>
        /// Send activity completion result
        /// </summary>
        public void SendActivityComplete(Diagnostics.DiagnosticResult result)
        {
            SendToJS("activity_complete", result);
        }

        /// <summary>
        /// Send progress update (0-1)
        /// </summary>
        public void SendProgress(float progress)
        {
            SendToJS("activity_progress", new { progress });
        }

        /// <summary>
        /// Request calibration data from host
        /// </summary>
        public void RequestCalibration()
        {
            SendToJS("request_calibration");
        }

        /// <summary>
        /// Send error to host
        /// </summary>
        public void SendError(string message, string code = "ACTIVITY_ERROR")
        {
            SendToJS("error", new { message, code });
        }

        // Called from JavaScript via SendMessage
        public void ReceiveFromJS(string messageJson)
        {
            try
            {
                var message = JsonUtility.FromJson<JSMessage>(messageJson);
                HandleMessage(message);
            }
            catch (Exception ex)
            {
                Debug.LogError($"Failed to parse JS message: {ex.Message}");
            }
        }

        // Called from JavaScript via SendMessage for initialization
        public void Initialize(string settingsJson)
        {
            OnSettingsReceived?.Invoke(settingsJson);
        }

        // Called from JavaScript via SendMessage for calibration
        public void SetCalibration(string calibrationJson)
        {
            OnCalibrationReceived?.Invoke(calibrationJson);
        }

        private void HandleMessage(JSMessage message)
        {
            switch (message.type)
            {
                case "start":
                    OnActivityStarted?.Invoke();
                    break;
                case "pause":
                    OnActivityPaused?.Invoke();
                    break;
                case "resume":
                    OnActivityResumed?.Invoke();
                    break;
                case "cancel":
                    OnActivityCancelled?.Invoke();
                    break;
                case "settings":
                    OnSettingsReceived?.Invoke(message.payload);
                    break;
                case "calibration":
                    OnCalibrationReceived?.Invoke(message.payload);
                    break;
                default:
                    Debug.LogWarning($"Unknown JS message type: {message.type}");
                    break;
            }
        }

        [Serializable]
        private class JSMessage
        {
            public string type;
            public string payload;
        }
    }
}
