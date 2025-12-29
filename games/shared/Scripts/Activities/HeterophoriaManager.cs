/**
 * BYNOCS Clone - Heterophoria Test Manager
 * Sample diagnostic activity for Gate D demonstration
 * 
 * Place this file in: Assets/Scripts/Activities/HeterophoriaManager.cs
 */

using System;
using System.Collections;
using UnityEngine;
using BYNOCS.Core;
using BYNOCS.Bridge;

namespace BYNOCS.Activities
{
    /// <summary>
    /// Heterophoria-specific settings
    /// </summary>
    [Serializable]
    public class HeterophoriaSettings
    {
        public string distance = "near";  // "near" or "far"
        public float optotypeSize = 0.3f;
        public int maxTrials = 10;
        public float trialDuration = 5f;
    }

    /// <summary>
    /// Heterophoria test results
    /// </summary>
    [Serializable]
    public class HeterophoriaResults : ActivityResults
    {
        public float horizontalDeviation;  // Prism diopters
        public float verticalDeviation;
        public string diagnosis;  // "orthophoria", "esophoria", "exophoria", etc.
        public int trialsCompleted;
        public float[] measurements;
    }

    /// <summary>
    /// Heterophoria Test Activity
    /// Tests for latent eye misalignment using alternate cover test
    /// </summary>
    public class HeterophoriaManager : GameManager<HeterophoriaManager>
    {
        #region Settings

        private HeterophoriaSettings activitySettings;
        
        #endregion

        #region State

        private int currentTrial;
        private float[] horizontalMeasurements;
        private float[] verticalMeasurements;
        private bool isTrialActive;

        #endregion

        #region UI References (assign in Inspector)

        [Header("UI Elements")]
        public GameObject targetObject;
        public GameObject leftOccluder;
        public GameObject rightOccluder;
        public UnityEngine.UI.Text instructionText;
        public UnityEngine.UI.Text progressText;

        #endregion

        #region GameManager Implementation

        protected override void OnSettingsReceived(ActivitySettings settings)
        {
            // Parse heterophoria-specific settings
            if (!string.IsNullOrEmpty(settings.settingsJson))
            {
                activitySettings = JsonUtility.FromJson<HeterophoriaSettings>(settings.settingsJson);
            }
            else
            {
                activitySettings = new HeterophoriaSettings();
            }

            WebGLBridge.Log($"Heterophoria settings: distance={activitySettings.distance}, trials={activitySettings.maxTrials}");
            
            // Initialize arrays
            horizontalMeasurements = new float[activitySettings.maxTrials];
            verticalMeasurements = new float[activitySettings.maxTrials];
        }

        protected override void OnActivityStart()
        {
            currentTrial = 0;
            isTrialActive = false;
            
            // Setup UI
            if (instructionText != null)
            {
                instructionText.text = "Focus on the target. Press SPACE when ready.";
            }
            
            StartCoroutine(RunTest());
        }

        protected override void OnActivityPause()
        {
            // Pause animation/timing
            Time.timeScale = 0;
        }

        protected override void OnActivityResume()
        {
            Time.timeScale = 1;
        }

        #endregion

        #region Test Logic

        private IEnumerator RunTest()
        {
            // Wait for user to be ready
            yield return WaitForKeyPress(KeyCode.Space);

            for (currentTrial = 0; currentTrial < activitySettings.maxTrials; currentTrial++)
            {
                if (State != ActivityState.Running) yield break;

                UpdateProgress((float)currentTrial / activitySettings.maxTrials * 100f);
                
                if (progressText != null)
                {
                    progressText.text = $"Trial {currentTrial + 1} / {activitySettings.maxTrials}";
                }

                // Run single trial
                yield return RunTrial(currentTrial);
                
                // Brief pause between trials
                yield return new WaitForSeconds(0.5f);
            }

            // Calculate and submit results
            CalculateAndSubmitResults();
        }

        private IEnumerator RunTrial(int trialIndex)
        {
            isTrialActive = true;

            // Phase 1: Cover left eye
            SetOccluder(true, false);
            if (instructionText != null)
            {
                instructionText.text = "Left eye covered. Focus on target.";
            }
            yield return new WaitForSeconds(activitySettings.trialDuration / 2);

            // Phase 2: Cover right eye (switch)
            SetOccluder(false, true);
            if (instructionText != null)
            {
                instructionText.text = "Right eye covered. Press LEFT/RIGHT arrow for horizontal, UP/DOWN for vertical shift.";
            }

            // Simulate measurement input (in real app, would use actual input or eye tracking)
            float h = 0, v = 0;
            float inputTimeout = activitySettings.trialDuration;
            float elapsed = 0;

            while (elapsed < inputTimeout)
            {
                if (Input.GetKeyDown(KeyCode.LeftArrow)) h -= 0.5f;
                if (Input.GetKeyDown(KeyCode.RightArrow)) h += 0.5f;
                if (Input.GetKeyDown(KeyCode.UpArrow)) v += 0.5f;
                if (Input.GetKeyDown(KeyCode.DownArrow)) v -= 0.5f;
                if (Input.GetKeyDown(KeyCode.Return)) break;

                elapsed += Time.deltaTime;
                yield return null;
            }

            // Record measurement
            horizontalMeasurements[trialIndex] = h;
            verticalMeasurements[trialIndex] = v;

            // Remove occluder
            SetOccluder(false, false);
            isTrialActive = false;
        }

        private void SetOccluder(bool leftCovered, bool rightCovered)
        {
            if (leftOccluder != null) leftOccluder.SetActive(leftCovered);
            if (rightOccluder != null) rightOccluder.SetActive(rightCovered);
        }

        private IEnumerator WaitForKeyPress(KeyCode key)
        {
            while (!Input.GetKeyDown(key))
            {
                yield return null;
            }
        }

        private void CalculateAndSubmitResults()
        {
            // Calculate averages
            float avgH = CalculateAverage(horizontalMeasurements, currentTrial);
            float avgV = CalculateAverage(verticalMeasurements, currentTrial);

            // Determine diagnosis
            string diagnosis = GetDiagnosis(avgH, avgV);

            // Create results
            var results = new HeterophoriaResults
            {
                horizontalDeviation = avgH,
                verticalDeviation = avgV,
                diagnosis = diagnosis,
                trialsCompleted = currentTrial,
                measurements = horizontalMeasurements,
                score = CalculateScore(avgH, avgV)
            };

            WebGLBridge.Log($"Test complete: H={avgH:F2}, V={avgV:F2}, diagnosis={diagnosis}");
            
            // Send to web
            CompleteActivity(results);
        }

        private float CalculateAverage(float[] values, int count)
        {
            if (count == 0) return 0;
            float sum = 0;
            for (int i = 0; i < count; i++)
            {
                sum += values[i];
            }
            return sum / count;
        }

        private string GetDiagnosis(float horizontal, float vertical)
        {
            const float threshold = 1f; // Prism diopters

            if (Mathf.Abs(horizontal) < threshold && Mathf.Abs(vertical) < threshold)
            {
                return "Orthophoria (Normal)";
            }
            else if (horizontal > threshold)
            {
                return "Exophoria";
            }
            else if (horizontal < -threshold)
            {
                return "Esophoria";
            }
            else if (vertical > threshold)
            {
                return "Hyperphoria";
            }
            else
            {
                return "Hypophoria";
            }
        }

        private int CalculateScore(float horizontal, float vertical)
        {
            // Score 0-100: 100 = perfect orthophoria, lower = more deviation
            float totalDeviation = Mathf.Abs(horizontal) + Mathf.Abs(vertical);
            int score = Mathf.Clamp(100 - (int)(totalDeviation * 10), 0, 100);
            return score;
        }

        #endregion
    }
}
