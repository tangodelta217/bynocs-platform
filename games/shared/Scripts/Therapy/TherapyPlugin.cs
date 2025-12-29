/**
 * BYNOCS Clone - Dichoptic Therapy Game Template
 * Base class and interfaces for dichoptic therapy games
 */

using System;
using System.Collections.Generic;
using UnityEngine;

namespace BYNOCS.Therapy
{
    /// <summary>
    /// Base interface for all therapy games
    /// </summary>
    public interface ITherapyGame
    {
        /// <summary>Unique game identifier</summary>
        string GameId { get; }
        
        /// <summary>Human-readable name</summary>
        string DisplayName { get; }
        
        /// <summary>Game category (dichoptic, vergence, etc.)</summary>
        string Category { get; }
        
        /// <summary>Initialize with settings from session</summary>
        void Initialize(TherapySettings settings);
        
        /// <summary>Start the game session</summary>
        void StartSession();
        
        /// <summary>Pause the session</summary>
        void PauseSession();
        
        /// <summary>Resume the session</summary>
        void ResumeSession();
        
        /// <summary>End session and return results</summary>
        TherapyResult EndSession();
        
        /// <summary>Called each frame during game</summary>
        void UpdateGame();
        
        /// <summary>Event fired when session completes</summary>
        event Action<TherapyResult> OnSessionComplete;
        
        /// <summary>Event fired on progress update</summary>
        event Action<TherapyProgress> OnProgressUpdate;
    }

    /// <summary>
    /// Settings passed from portal to therapy game
    /// </summary>
    [Serializable]
    public class TherapySettings
    {
        public string gameId;
        public string patientId;
        public string sessionId;
        public string locale;
        
        // Calibration data
        public Diagnostics.CalibrationData calibration;
        
        // Therapy-specific settings
        public int startingLevel = 1;
        public int targetDurationMinutes = 10;
        public float contrastBalance = 0.5f; // 0 = weak eye full, 1 = strong eye full
        public float antiSuppressionLevel = 0.5f;
        
        // Eye dominance
        public Eye dominantEye = Eye.Right;
        public Eye weakeEye = Eye.Left;
        
        // Custom settings
        public Dictionary<string, object> customSettings;
        
        public T GetSetting<T>(string key, T defaultValue = default)
        {
            if (customSettings != null && customSettings.TryGetValue(key, out var value))
            {
                try
                {
                    return (T)Convert.ChangeType(value, typeof(T));
                }
                catch
                {
                    return defaultValue;
                }
            }
            return defaultValue;
        }
    }

    /// <summary>
    /// Eye identifier
    /// </summary>
    public enum Eye
    {
        Left,
        Right

    }

    /// <summary>
    /// Progress update during therapy
    /// </summary>
    [Serializable]
    public class TherapyProgress
    {
        public int currentLevel;
        public float elapsedMinutes;
        public float targetMinutes;
        public float progressPercent;
        public int score;
        public int streakCount;
    }

    /// <summary>
    /// Result data returned from therapy session
    /// </summary>
    [Serializable]
    public class TherapyResult
    {
        public string gameId;
        public bool success;
        public int durationSeconds;
        public string status; // "completed", "paused", "aborted"
        
        // Performance metrics
        public int finalLevel;
        public int totalScore;
        public int correctResponses;
        public int totalResponses;
        public float averageReactionTimeMs;
        
        // Anti-suppression metrics
        public float suppressionEvents; // Number of times suppression detected
        public float contrastBalanceUsed;
        
        // Progression
        public List<LevelProgression> levelHistory;
        
        public TherapyResult(string gameId)
        {
            this.gameId = gameId;
            this.levelHistory = new List<LevelProgression>();
        }
        
        public string ToJson()
        {
            return JsonUtility.ToJson(this);
        }
    }

    /// <summary>
    /// Level progression record
    /// </summary>
    [Serializable]
    public class LevelProgression
    {
        public int level;
        public float startTime;
        public float endTime;
        public int score;
        public bool passed;
    }

    /// <summary>
    /// Dichoptic stimulus manager - controls contrast balance between eyes
    /// </summary>
    public class DichopticController : MonoBehaviour
    {
        [Header("Eye Layers")]
        [SerializeField] private Camera leftEyeCamera;
        [SerializeField] private Camera rightEyeCamera;
        [SerializeField] private RenderTexture leftEyeTexture;
        [SerializeField] private RenderTexture rightEyeTexture;
        
        [Header("Contrast Settings")]
        [Range(0f, 1f)]
        [SerializeField] private float contrastBalance = 0.5f;
        
        [Header("Colors")]
        [SerializeField] private Color leftEyeColor = new Color(1f, 0f, 0f);
        [SerializeField] private Color rightEyeColor = new Color(0f, 1f, 1f);
        
        private Eye dominantEye = Eye.Right;
        private float targetContrast;
        private float currentContrast;
        private float contrastTransitionSpeed = 0.5f;

        public void Initialize(Diagnostics.CalibrationData calibration, Eye dominant)
        {
            dominantEye = dominant;
            leftEyeColor = calibration.GetLeftEyeColor();
            rightEyeColor = calibration.GetRightEyeColor();
            
            UpdateEyeColors();
        }

        public void SetContrastBalance(float balance)
        {
            targetContrast = Mathf.Clamp01(balance);
        }

        public float GetContrastBalance() => currentContrast;

        void Update()
        {
            // Smooth transition to target contrast
            currentContrast = Mathf.MoveTowards(
                currentContrast, 
                targetContrast, 
                contrastTransitionSpeed * Time.deltaTime
            );
            
            ApplyContrastBalance();
        }

        private void ApplyContrastBalance()
        {
            // Contrast balance: 0 = weak eye full visibility, 1 = strong eye full visibility
            float weakEyeIntensity = 1f - currentContrast;
            float strongEyeIntensity = currentContrast;
            
            // Apply to appropriate eyes based on dominance
            if (dominantEye == Eye.Right)
            {
                SetEyeIntensity(leftEyeCamera, weakEyeIntensity);
                SetEyeIntensity(rightEyeCamera, strongEyeIntensity);
            }
            else
            {
                SetEyeIntensity(leftEyeCamera, strongEyeIntensity);
                SetEyeIntensity(rightEyeCamera, weakEyeIntensity);
            }
        }

        private void SetEyeIntensity(Camera cam, float intensity)
        {
            if (cam != null)
            {
                // Adjust camera background or post-processing intensity
                Color bgColor = cam.backgroundColor;
                bgColor.a = intensity;
                cam.backgroundColor = bgColor;
            }
        }

        private void UpdateEyeColors()
        {
            // Update shaders or materials with eye-specific colors
        }

        /// <summary>
        /// Apply dichoptic coloring to a game object
        /// </summary>
        public void SetObjectForEye(GameObject obj, Eye eye)
        {
            var renderer = obj.GetComponent<SpriteRenderer>();
            if (renderer != null)
            {
                renderer.color = eye == Eye.Left ? leftEyeColor : rightEyeColor;
            }
        }

        /// <summary>
        /// Set layer for eye-specific rendering
        /// </summary>
        public void SetLayerForEye(GameObject obj, Eye eye)
        {
            int layer = eye == Eye.Left ? LayerMask.NameToLayer("LeftEye") : LayerMask.NameToLayer("RightEye");
            obj.layer = layer;
            
            foreach (Transform child in obj.transform)
            {
                child.gameObject.layer = layer;
            }
        }
    }

    /// <summary>
    /// Anti-suppression manager - detects and responds to suppression
    /// </summary>
    public class AntiSuppressionController : MonoBehaviour
    {
        [Header("Anti-Suppression Settings")]
        [SerializeField] private float checkInterval = 5f;
        [SerializeField] private float responseTimeout = 3f;
        
        private DichopticController dichopticController;
        private float lastCheckTime;
        private int suppressionCount;
        private bool isCheckingActive;
        private Eye checkedEye;
        private Action<Eye> onSuppressionDetected;

        public int SuppressionCount => suppressionCount;

        public void Initialize(DichopticController controller, Action<Eye> suppressionCallback)
        {
            dichopticController = controller;
            onSuppressionDetected = suppressionCallback;
            lastCheckTime = Time.time;
        }

        void Update()
        {
            if (Time.time - lastCheckTime >= checkInterval && !isCheckingActive)
            {
                StartSuppressionCheck();
            }
        }

        private void StartSuppressionCheck()
        {
            isCheckingActive = true;
            
            // Randomly select an eye to flash a target
            checkedEye = UnityEngine.Random.value > 0.5f ? Eye.Left : Eye.Right;
            
            // Show anti-suppression stimulus to one eye only
            ShowAntiSuppressionStimulus(checkedEye);
            
            // Wait for response
            Invoke(nameof(CheckResponse), responseTimeout);
        }

        private void ShowAntiSuppressionStimulus(Eye eye)
        {
            // Display a brief flash or target visible only to one eye
            // Patient must respond (e.g., press space) if they see it
        }

        public void OnPlayerResponse()
        {
            if (isCheckingActive)
            {
                // Response received - no suppression detected
                CancelInvoke(nameof(CheckResponse));
                EndCheck(false);
            }
        }

        private void CheckResponse()
        {
            if (isCheckingActive)
            {
                // No response - suppression detected
                suppressionCount++;
                onSuppressionDetected?.Invoke(checkedEye);
                EndCheck(true);
            }
        }

        private void EndCheck(bool suppressionDetected)
        {
            isCheckingActive = false;
            lastCheckTime = Time.time;
            
            if (suppressionDetected)
            {
                // Adjust contrast to help the suppressed eye
                float currentBalance = dichopticController.GetContrastBalance();
                
                // If the suppressed eye was the weak eye, reduce the contrast balance
                // to make the weak eye's content more visible
                if (checkedEye == Eye.Left && currentBalance > 0.3f)
                {
                    dichopticController.SetContrastBalance(currentBalance - 0.1f);
                }
                else if (checkedEye == Eye.Right && currentBalance < 0.7f)
                {
                    dichopticController.SetContrastBalance(currentBalance + 0.1f);
                }
            }
        }
    }
}
