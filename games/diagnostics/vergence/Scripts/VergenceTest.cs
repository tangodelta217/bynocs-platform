/**
 * BYNOCS Clone - Fusional Vergence Test (Divergence/Convergence)
 * Measures vergence ranges by progressively moving targets
 */

using System;
using System.Collections;
using UnityEngine;
using BYNOCS.Diagnostics;
using BYNOCS.Bridge;

namespace BYNOCS.Diagnostics.Activities
{
    /// <summary>
    /// Fusional Vergence diagnostic test
    /// Tests both divergence (base-out) and convergence (base-in) ranges
    /// </summary>
    public class VergenceTest : MonoBehaviour, IDiagnosticActivity
    {
        public string ActivityId => testDirection == Direction.BaseOut ? "vergence-divergence" : "vergence-convergence";
        public string DisplayName => testDirection == Direction.BaseOut ? "Fusional Vergence - Divergence" : "Fusional Vergence - Convergence";
        public string Category => "vergence";

        public event Action<DiagnosticResult> OnTestComplete;
        public event Action<float> OnProgressUpdate;

        [Header("Test Components")]
        [SerializeField] private GameObject leftEyeTarget;
        [SerializeField] private GameObject rightEyeTarget;
        [SerializeField] private SpriteRenderer leftEyeFilter;
        [SerializeField] private SpriteRenderer rightEyeFilter;
        [SerializeField] private UnityEngine.UI.Text prismValueText;

        [Header("Test Settings")]
        [SerializeField] private Direction testDirection = Direction.BaseOut;
        private int startPrism = 0;
        private int stepSize = 1;
        private int maxPrism = 35;
        private CalibrationData calibration;

        // Test state
        private enum TestPhase { Instructions, Testing, Complete }
        private TestPhase currentPhase;
        private int currentPrism;
        private float targetSeparation; // In pixels
        
        // Results
        private int blurPoint = -1;  // First noticed blur (-1 if not recorded)
        private int breakPoint = -1; // Diplopia occurs
        private int recoveryPoint = -1; // Fusion recovers
        private DateTime startTime;

        public void Initialize(DiagnosticSettings settings)
        {
            calibration = settings.calibration;
            startPrism = settings.GetSetting("startPrism", 0);
            stepSize = settings.GetSetting("stepSize", 1);
            
            // Determine test direction from activity ID
            if (settings.activityId.Contains("divergence"))
                testDirection = Direction.BaseOut;
            else if (settings.activityId.Contains("convergence"))
                testDirection = Direction.BaseIn;
            
            // Set up dichoptic colors
            if (leftEyeFilter != null)
                leftEyeFilter.color = calibration.GetLeftEyeColor();
            if (rightEyeFilter != null)
                rightEyeFilter.color = calibration.GetRightEyeColor();

            currentPrism = startPrism;
            currentPhase = TestPhase.Instructions;
        }

        public void StartTest()
        {
            startTime = DateTime.Now;
            currentPhase = TestPhase.Instructions;
            StartCoroutine(ShowInstructions());
        }

        public void UpdateTest()
        {
            if (currentPhase != TestPhase.Testing) return;

            // Update target positions based on prism demand
            UpdateTargetPositions();

            // Handle patient input
            HandleInput();
        }

        public DiagnosticResult EndTest()
        {
            var result = new DiagnosticResult(ActivityId)
            {
                success = true,
                status = "completed",
                durationSeconds = (int)(DateTime.Now - startTime).TotalSeconds
            };

            result.SetValue("direction", testDirection.ToString());
            result.SetValue("blurPoint", blurPoint);
            result.SetValue("breakPoint", breakPoint);
            result.SetValue("recoveryPoint", recoveryPoint);
            result.SetValue("startPrism", startPrism);
            result.SetValue("stepSize", stepSize);
            
            // Calculate vergence range
            if (breakPoint >= 0 && recoveryPoint >= 0)
            {
                result.SetValue("vergenceRange", $"{blurPoint}/{breakPoint}/{recoveryPoint}");
            }

            return result;
        }

        public void Dispose()
        {
            // Cleanup
        }

        private IEnumerator ShowInstructions()
        {
            yield return new WaitForSeconds(3f);
            currentPhase = TestPhase.Testing;
        }

        private void UpdateTargetPositions()
        {
            // Convert prism diopters to pixel separation
            // 1Δ at 40cm ≈ 0.4cm displacement
            // At 3m, 1Δ ≈ 3cm displacement
            float viewingDistanceCm = 40f; // Near test
            float displacementCmPerPrism = viewingDistanceCm / 100f; // tan(1Δ) ≈ 0.01 rad
            float totalDisplacementCm = currentPrism * displacementCmPerPrism;
            float displacementPx = calibration.CmToPixels(totalDisplacementCm);

            // Move targets apart (divergence) or together (convergence)
            float direction = testDirection == Direction.BaseOut ? 1f : -1f;
            
            if (leftEyeTarget != null)
            {
                Vector3 pos = leftEyeTarget.transform.localPosition;
                pos.x = -displacementPx * direction / 100f; // Scale for Unity units
                leftEyeTarget.transform.localPosition = pos;
            }
            
            if (rightEyeTarget != null)
            {
                Vector3 pos = rightEyeTarget.transform.localPosition;
                pos.x = displacementPx * direction / 100f;
                rightEyeTarget.transform.localPosition = pos;
            }

            // Update display
            if (prismValueText != null)
            {
                prismValueText.text = $"{currentPrism}Δ";
            }

            // Progress
            OnProgressUpdate?.Invoke((float)currentPrism / maxPrism);
        }

        private void HandleInput()
        {
            // Space/Enter = Clear, continue increasing
            if (Input.GetKeyDown(KeyCode.Space) || Input.GetKeyDown(KeyCode.Return))
            {
                currentPrism += stepSize;
                
                if (currentPrism > maxPrism)
                {
                    // Maxed out without break
                    breakPoint = maxPrism;
                    StartRecoveryPhase();
                }
            }
            // B = Blur point
            else if (Input.GetKeyDown(KeyCode.B))
            {
                if (blurPoint < 0)
                {
                    blurPoint = currentPrism;
                }
                currentPrism += stepSize;
            }
            // D = Diplopia (break point)
            else if (Input.GetKeyDown(KeyCode.D))
            {
                breakPoint = currentPrism;
                StartRecoveryPhase();
            }
        }

        private void StartRecoveryPhase()
        {
            // Now decrease prism until fusion recovers
            StartCoroutine(RecoveryPhase());
        }

        private IEnumerator RecoveryPhase()
        {
            yield return new WaitForSeconds(0.5f);

            while (currentPrism > 0)
            {
                currentPrism -= stepSize;
                UpdateTargetPositions();
                
                yield return new WaitForSeconds(0.5f);

                // Check for recovery (R key)
                if (Input.GetKey(KeyCode.R))
                {
                    recoveryPoint = currentPrism;
                    break;
                }
            }

            if (recoveryPoint < 0)
            {
                recoveryPoint = 0;
            }

            CompleteTest();
        }

        private void CompleteTest()
        {
            currentPhase = TestPhase.Complete;
            var result = EndTest();
            
            JSBridge.Instance.SendActivityComplete(result);
            OnTestComplete?.Invoke(result);
        }
    }
}
