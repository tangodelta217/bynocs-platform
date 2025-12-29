/**
 * BYNOCS Clone - Game Manager
 * Base class for managing diagnostic and therapy activities in Unity
 * 
 * Place this file in: Assets/Scripts/Core/GameManager.cs
 */

using System;
using System.Collections;
using UnityEngine;
using BYNOCS.Bridge;

namespace BYNOCS.Core
{
    /// <summary>
    /// Activity state machine
    /// </summary>
    public enum ActivityState
    {
        Uninitialized,
        Ready,
        Running,
        Paused,
        Completed,
        Failed
    }

    /// <summary>
    /// Settings received from web application
    /// </summary>
    [Serializable]
    public class ActivitySettings
    {
        public string sessionId;
        public string activityId;
        public string patientId;
        public string settingsJson;
    }

    /// <summary>
    /// Base results class - extend for specific activities
    /// </summary>
    [Serializable]
    public class ActivityResults
    {
        public string activityId;
        public float duration;
        public int score;
        public bool completed;
        public string timestamp;
    }

    /// <summary>
    /// Base Game Manager - singleton that manages activity lifecycle
    /// </summary>
    public abstract class GameManager<T> : MonoBehaviour where T : GameManager<T>
    {
        #region Singleton
        
        private static T _instance;
        public static T Instance
        {
            get
            {
                if (_instance == null)
                {
                    _instance = FindObjectOfType<T>();
                }
                return _instance;
            }
        }

        #endregion

        #region Properties

        public ActivityState State { get; protected set; } = ActivityState.Uninitialized;
        public ActivitySettings Settings { get; protected set; }
        public float ElapsedTime { get; protected set; }
        
        protected DateTime startTime;
        protected bool isInitialized;

        #endregion

        #region Unity Lifecycle

        protected virtual void Awake()
        {
            if (_instance != null && _instance != this)
            {
                Destroy(gameObject);
                return;
            }
            _instance = (T)this;
            DontDestroyOnLoad(gameObject);
        }

        protected virtual void Start()
        {
            // Signal to web that Unity is ready
            StartCoroutine(SignalReadyDelayed());
        }

        protected virtual void Update()
        {
            if (State == ActivityState.Running)
            {
                ElapsedTime = (float)(DateTime.UtcNow - startTime).TotalSeconds;
            }
        }

        private IEnumerator SignalReadyDelayed()
        {
            // Wait a frame for everything to initialize
            yield return null;
            WebGLBridge.SignalReady();
            State = ActivityState.Ready;
        }

        #endregion

        #region Web → Unity Messages (called via SendMessage)

        /// <summary>
        /// Initialize from web with settings JSON
        /// Called by: unityInstance.SendMessage('GameManager', 'InitializeFromWeb', json)
        /// </summary>
        public void InitializeFromWeb(string settingsJson)
        {
            try
            {
                WebGLBridge.Log($"Received settings: {settingsJson}");
                Settings = JsonUtility.FromJson<ActivitySettings>(settingsJson);
                
                // Parse activity-specific settings
                OnSettingsReceived(Settings);
                
                isInitialized = true;
                State = ActivityState.Ready;
            }
            catch (Exception ex)
            {
                WebGLBridge.LogError($"Failed to parse settings: {ex.Message}");
                WebGLBridge.NotifyError($"Settings parse error: {ex.Message}");
            }
        }

        /// <summary>
        /// Start the activity
        /// </summary>
        public void StartActivity()
        {
            if (!isInitialized)
            {
                WebGLBridge.LogError("Cannot start: not initialized");
                return;
            }

            if (State != ActivityState.Ready)
            {
                WebGLBridge.LogWarning($"Cannot start from state: {State}");
                return;
            }

            WebGLBridge.Log("Starting activity");
            startTime = DateTime.UtcNow;
            ElapsedTime = 0;
            State = ActivityState.Running;
            
            WebGLBridge.NotifyStarted();
            OnActivityStart();
        }

        /// <summary>
        /// Pause the activity
        /// </summary>
        public void PauseActivity()
        {
            if (State == ActivityState.Running)
            {
                State = ActivityState.Paused;
                OnActivityPause();
            }
        }

        /// <summary>
        /// Resume the activity
        /// </summary>
        public void ResumeActivity()
        {
            if (State == ActivityState.Paused)
            {
                State = ActivityState.Running;
                OnActivityResume();
            }
        }

        /// <summary>
        /// Abort the activity
        /// </summary>
        public void AbortActivity()
        {
            State = ActivityState.Failed;
            OnActivityAbort();
            WebGLBridge.NotifyError("Activity aborted by user");
        }

        #endregion

        #region Protected Methods for Subclasses

        /// <summary>
        /// Call when activity is complete to send results
        /// </summary>
        protected void CompleteActivity(ActivityResults results)
        {
            State = ActivityState.Completed;
            results.duration = ElapsedTime;
            results.activityId = Settings?.activityId ?? "unknown";
            results.timestamp = DateTime.UtcNow.ToString("o");
            results.completed = true;
            
            WebGLBridge.NotifyCompleted(results);
            OnActivityComplete(results);
        }

        /// <summary>
        /// Send progress update (0-100)
        /// </summary>
        protected void UpdateProgress(float progress)
        {
            WebGLBridge.NotifyProgress(Mathf.Clamp(progress, 0f, 100f));
        }

        #endregion

        #region Abstract Methods - Implement in Subclass

        /// <summary>
        /// Called when settings are received from web
        /// Parse activity-specific settings here
        /// </summary>
        protected abstract void OnSettingsReceived(ActivitySettings settings);

        /// <summary>
        /// Called when activity starts
        /// Initialize the actual activity logic here
        /// </summary>
        protected abstract void OnActivityStart();

        /// <summary>
        /// Called when activity is paused
        /// </summary>
        protected virtual void OnActivityPause() { }

        /// <summary>
        /// Called when activity is resumed
        /// </summary>
        protected virtual void OnActivityResume() { }

        /// <summary>
        /// Called when activity is aborted
        /// </summary>
        protected virtual void OnActivityAbort() { }

        /// <summary>
        /// Called when activity completes
        /// </summary>
        protected virtual void OnActivityComplete(ActivityResults results) { }

        #endregion
    }
}
