/**
 * BYNOCS Clone - Heterophoria/Tropia Test
 * Measures ocular alignment using cover/uncover test simulation
 */

using System;
using System.Collections;
using UnityEngine;
using BYNOCS.Diagnostics;
using BYNOCS.Bridge;

namespace BYNOCS.Diagnostics.Activities
{
    /// <summary>
    /// Heterophoria/Tropia diagnostic test
    /// Patient views a fixation target while eyes are alternately occluded
    /// </summary>
    public class HeterophoriaTest : MonoBehaviour, IDiagnosticActivity
    {
        public string ActivityId => "heterophoria";
        public string DisplayName => "Heterophoria / Tropia";
        public string Category => "binocular";

        public event Action<DiagnosticResult> OnTestComplete;
        public event Action<float> OnProgressUpdate;

        [Header("Test Components")]
        [SerializeField] private GameObject fixationTarget;
        [SerializeField] private GameObject occluder;
        [SerializeField] private SpriteRenderer leftEyeFilter;
        [SerializeField] private SpriteRenderer rightEyeFilter;
        [SerializeField] private RectTransform targetController;

        [Header("Test Settings")]
        private float testDistanceCm = 40f; // Near test
        private float optotypeLogMAR = 0.3f;
        private CalibrationData calibration;

        // Test state
        private enum TestPhase { Instructions, CoverLeft, CoverRight, Measurement, Complete }
        private TestPhase currentPhase;
        private Eye coveredEye;
        private float phaseStartTime;
        private int measurementCount;
        private const int TOTAL_MEASUREMENTS = 3;

        // Results
        private float horizontalDeviation; // Prism diopters, negative = eso, positive = exo
        private float verticalDeviation;
        private string diagnosisType; // "orthophoria", "esophoria", "exophoria", "hyperphoria"
        private DateTime startTime;

        public void Initialize(DiagnosticSettings settings)
        {
            calibration = settings.calibration;
            testDistanceCm = settings.GetSetting("testDistance", "near") == "distance" ? 300f : 40f;
            optotypeLogMAR = settings.GetSetting("optotypeSize", 0.3f);
            
            // Set up colors for dichoptic display
            if (leftEyeFilter != null)
                leftEyeFilter.color = calibration.GetLeftEyeColor();
            if (rightEyeFilter != null)
                rightEyeFilter.color = calibration.GetRightEyeColor();

            // Size fixation target based on calibration
            float targetSize = calibration.LogMARToPixels(optotypeLogMAR, testDistanceCm);
            fixationTarget.transform.localScale = Vector3.one * (targetSize / 100f);

            currentPhase = TestPhase.Instructions;
            measurementCount = 0;
        }

        public void StartTest()
        {
            startTime = DateTime.Now;
            currentPhase = TestPhase.Instructions;
            ShowInstructions();
        }

        public void UpdateTest()
        {
            switch (currentPhase)
            {
                case TestPhase.CoverLeft:
                case TestPhase.CoverRight:
                    UpdateCoverPhase();
                    break;
                case TestPhase.Measurement:
                    UpdateMeasurement();
                    break;
            }
        }

        public DiagnosticResult EndTest()
        {
            var result = new DiagnosticResult(ActivityId)
            {
                success = true,
                status = "completed",
                durationSeconds = (int)(DateTime.Now - startTime).TotalSeconds
            };

            result.SetValue("horizontalDeviation", horizontalDeviation);
            result.SetValue("verticalDeviation", verticalDeviation);
            result.SetValue("diagnosisType", diagnosisType);
            result.SetValue("measurementCount", measurementCount);
            result.SetValue("testDistance", testDistanceCm);

            return result;
        }

        public void Dispose()
        {
            // Cleanup resources
        }

        private void ShowInstructions()
        {
            // Show test instructions
            // After patient acknowledges, move to testing
            StartCoroutine(InstructionPhase());
        }

        private IEnumerator InstructionPhase()
        {
            // Wait for 3 seconds showing instructions
            yield return new WaitForSeconds(3f);
            
            // Start first cover phase
            currentPhase = TestPhase.CoverLeft;
            coveredEye = Eye.Left;
            phaseStartTime = Time.time;
            StartCoverPhase(Eye.Left);
        }

        private void StartCoverPhase(Eye eye)
        {
            coveredEye = eye;
            
            // Position occluder over the appropriate eye
            if (occluder != null)
            {
                float xOffset = eye == Eye.Left ? -2f : 2f; // Offset to left or right
                occluder.transform.localPosition = new Vector3(xOffset, 0, 0);
                occluder.SetActive(true);
            }
        }

        private void UpdateCoverPhase()
        {
            float elapsed = Time.time - phaseStartTime;
            
            // Cover phase lasts 2 seconds
            if (elapsed >= 2f)
            {
                if (currentPhase == TestPhase.CoverLeft)
                {
                    currentPhase = TestPhase.CoverRight;
                    coveredEye = Eye.Right;
                    phaseStartTime = Time.time;
                    StartCoverPhase(Eye.Right);
                }
                else
                {
                    currentPhase = TestPhase.Measurement;
                    occluder?.SetActive(false);
                    phaseStartTime = Time.time;
                }
            }

            OnProgressUpdate?.Invoke((float)measurementCount / TOTAL_MEASUREMENTS);
        }

        private void UpdateMeasurement()
        {
            // Wait for patient input (keyboard arrows to indicate perceived movement)
            if (Input.GetKeyDown(KeyCode.LeftArrow))
            {
                // Movement to left = exophoria
                horizontalDeviation += 2f; // 2Δ per keypress
            }
            else if (Input.GetKeyDown(KeyCode.RightArrow))
            {
                // Movement to right = esophoria
                horizontalDeviation -= 2f;
            }
            else if (Input.GetKeyDown(KeyCode.UpArrow))
            {
                verticalDeviation += 2f; // Hyperphoria
            }
            else if (Input.GetKeyDown(KeyCode.DownArrow))
            {
                verticalDeviation -= 2f; // Hypophoria
            }
            else if (Input.GetKeyDown(KeyCode.Space) || Input.GetKeyDown(KeyCode.Return))
            {
                // Confirm measurement
                measurementCount++;
                
                if (measurementCount >= TOTAL_MEASUREMENTS)
                {
                    CalculateDiagnosis();
                    currentPhase = TestPhase.Complete;
                    CompleteTest();
                }
                else
                {
                    // Reset for next measurement
                    currentPhase = TestPhase.CoverLeft;
                    phaseStartTime = Time.time;
                    StartCoverPhase(Eye.Left);
                }
            }
        }

        private void CalculateDiagnosis()
        {
            // Average the measurements
            horizontalDeviation /= measurementCount;
            verticalDeviation /= measurementCount;

            // Determine diagnosis type
            if (Mathf.Abs(horizontalDeviation) < 1f && Mathf.Abs(verticalDeviation) < 1f)
            {
                diagnosisType = "orthophoria";
            }
            else if (horizontalDeviation < -1f)
            {
                diagnosisType = "esophoria";
            }
            else if (horizontalDeviation > 1f)
            {
                diagnosisType = "exophoria";
            }
            else if (Mathf.Abs(verticalDeviation) > 1f)
            {
                diagnosisType = verticalDeviation > 0 ? "hyperphoria" : "hypophoria";
            }
        }

        private void CompleteTest()
        {
            var result = EndTest();
            
            // Send result to JavaScript host
            JSBridge.Instance.SendActivityComplete(result);
            
            OnTestComplete?.Invoke(result);
        }
    }
}
