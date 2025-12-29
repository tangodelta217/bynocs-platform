/**
 * BYNOCS Clone - Diagnostic Plugin Template
 * Interface specification for diagnostic activity implementations
 */

using System;
using System.Collections.Generic;
using UnityEngine;

namespace BYNOCS.Diagnostics
{
    /// <summary>
    /// Base interface for all diagnostic activities
    /// </summary>
    public interface IDiagnosticActivity
    {
        /// <summary>Unique activity identifier</summary>
        string ActivityId { get; }
        
        /// <summary>Human-readable name</summary>
        string DisplayName { get; }
        
        /// <summary>Category for grouping (binocular, vergence, etc.)</summary>
        string Category { get; }
        
        /// <summary>Initialize with settings from portal</summary>
        void Initialize(DiagnosticSettings settings);
        
        /// <summary>Start the diagnostic test</summary>
        void StartTest();
        
        /// <summary>Called each frame during test</summary>
        void UpdateTest();
        
        /// <summary>End test and return results</summary>
        DiagnosticResult EndTest();
        
        /// <summary>Clean up resources</summary>
        void Dispose();
        
        /// <summary>Event fired when test completes</summary>
        event Action<DiagnosticResult> OnTestComplete;
        
        /// <summary>Event fired on progress update</summary>
        event Action<float> OnProgressUpdate;
    }

    /// <summary>
    /// Settings passed from portal to activity
    /// </summary>
    [Serializable]
    public class DiagnosticSettings
    {
        public string activityId;
        public string patientId;
        public string runId;
        public string locale;
        
        // Calibration data
        public CalibrationData calibration;
        
        // Activity-specific settings (parsed from JSON)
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
    /// Calibration data from portal
    /// </summary>
    [Serializable]
    public class CalibrationData
    {
        public float pixelsPerCm = 38.4f;
        public string vaNotation = "6/6";
        public string leftEyeColor = "#e74c3c";
        public int leftEyeIntensity = 200;
        public string rightEyeColor = "#00b7eb";
        public int rightEyeIntensity = 200;
        
        /// <summary>Convert cm to pixels</summary>
        public float CmToPixels(float cm) => cm * pixelsPerCm;
        
        /// <summary>Convert pixels to cm</summary>
        public float PixelsToCm(float px) => px / pixelsPerCm;
        
        /// <summary>
        /// Convert logMAR to pixels at given viewing distance
        /// </summary>
        public float LogMARToPixels(float logMAR, float viewingDistanceCm)
        {
            // logMAR to arc minutes: 5 * 10^logMAR
            float arcMinutes = 5f * Mathf.Pow(10f, logMAR);
            float degrees = arcMinutes / 60f;
            
            // Size in cm at viewing distance
            float sizeInCm = 2f * viewingDistanceCm * Mathf.Tan(degrees * Mathf.PI / 360f);
            
            return CmToPixels(sizeInCm);
        }
        
        /// <summary>Parse hex color to Unity Color</summary>
        public Color GetLeftEyeColor()
        {
            ColorUtility.TryParseHtmlString(leftEyeColor, out Color color);
            color.a = leftEyeIntensity / 255f;
            return color;
        }
        
        public Color GetRightEyeColor()
        {
            ColorUtility.TryParseHtmlString(rightEyeColor, out Color color);
            color.a = rightEyeIntensity / 255f;
            return color;
        }
    }

    /// <summary>
    /// Result data returned from activity
    /// </summary>
    [Serializable]
    public class DiagnosticResult
    {
        public string activityId;
        public bool success;
        public int durationSeconds;
        public string status; // "completed", "skipped", "error"
        
        // Activity-specific results
        public Dictionary<string, object> data;
        
        public DiagnosticResult(string activityId)
        {
            this.activityId = activityId;
            this.data = new Dictionary<string, object>();
        }
        
        public void SetValue(string key, object value)
        {
            data[key] = value;
        }
        
        public string ToJson()
        {
            return JsonUtility.ToJson(this);
        }
    }

    /// <summary>
    /// Common test types for diagnostic activities
    /// </summary>
    public enum TestType
    {
        Heterophoria,
        Accommodation,
        VergenceDivergence,
        VergenceConvergence,
        Worth4Dot,
        ColourVision,
        StereopsisNear,
        StereopsisDistance,
        VisualFunctions,
        SaccadicEyeMovements,
        PursuitEyeMovements,
        VisualMemory,
        Aniseikonia,
        EOMFunction
    }

    /// <summary>
    /// Eye identifier
    /// </summary>
    public enum Eye
    {
        Left,
        Right,
        Both
    }

    /// <summary>
    /// Measurement directions for phoria/vergence tests
    /// </summary>
    public enum Direction
    {
        Base,      // Neutral
        BaseIn,    // Convergence
        BaseOut,   // Divergence
        Up,
        Down
    }
}
