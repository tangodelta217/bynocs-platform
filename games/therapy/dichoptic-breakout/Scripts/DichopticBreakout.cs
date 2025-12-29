/**
 * BYNOCS Clone - Dichoptic Breakout Game
 * Breakout-style game with dichoptic presentation
 */

using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using BYNOCS.Therapy;
using BYNOCS.Diagnostics;
using BYNOCS.Bridge;

namespace BYNOCS.Therapy.Games
{
    /// <summary>
    /// Dichoptic Breakout - paddle and ball visible to weak eye, bricks to strong eye
    /// </summary>
    public class DichopticBreakout : MonoBehaviour, ITherapyGame
    {
        public string GameId => "dichoptic-breakout";
        public string DisplayName => "Dichoptic Breakout";
        public string Category => "dichoptic";

        public event Action<TherapyResult> OnSessionComplete;
        public event Action<TherapyProgress> OnProgressUpdate;

        [Header("Game Components")]
        [SerializeField] private GameObject paddle;
        [SerializeField] private GameObject ball;
        [SerializeField] private GameObject brickPrefab;
        [SerializeField] private Transform brickContainer;
        [SerializeField] private DichopticController dichopticController;
        [SerializeField] private AntiSuppressionController antiSuppressionController;

        [Header("UI")]
        [SerializeField] private UnityEngine.UI.Text scoreText;
        [SerializeField] private UnityEngine.UI.Text levelText;
        [SerializeField] private UnityEngine.UI.Text timerText;

        [Header("Game Settings")]
        private int startLevel = 1;
        private int targetDurationMinutes = 10;
        private float contrastBalance = 0.5f;
        private float paddleSpeed = 10f;
        private float ballSpeed = 8f;

        // Game state
        private enum GameState { Ready, Playing, Paused, LevelComplete, GameOver }
        private GameState currentState;
        private int currentLevel;
        private int score;
        private int lives = 3;
        private float sessionStartTime;
        private float pausedTime;
        private Vector2 ballVelocity;
        private List<GameObject> activeBricks = new List<GameObject>();
        private List<LevelProgression> levelHistory = new List<LevelProgression>();
        private float levelStartTime;
        private int levelScore;
        private int correctHits;
        private int totalSwings;
        private List<float> reactionTimes = new List<float>();

        // Calibration
        private CalibrationData calibration;
        private Eye dominantEye;

        public void Initialize(TherapySettings settings)
        {
            calibration = settings.calibration;
            startLevel = settings.startingLevel;
            targetDurationMinutes = settings.targetDurationMinutes;
            contrastBalance = settings.contrastBalance;
            dominantEye = settings.dominantEye;
            
            // Initialize dichoptic controller
            dichopticController.Initialize(calibration, dominantEye);
            dichopticController.SetContrastBalance(contrastBalance);
            
            // Initialize anti-suppression
            antiSuppressionController.Initialize(dichopticController, OnSuppressionDetected);
            
            // Apply dichoptic coloring
            // Paddle and ball visible to WEAK eye (opposite of dominant)
            Eye weakEye = dominantEye == Eye.Right ? Eye.Left : Eye.Right;
            dichopticController.SetObjectForEye(paddle, weakEye);
            dichopticController.SetObjectForEye(ball, weakEye);
            
            currentLevel = startLevel;
            currentState = GameState.Ready;
        }

        public void StartSession()
        {
            sessionStartTime = Time.time;
            pausedTime = 0;
            score = 0;
            lives = 3;
            
            SetupLevel(currentLevel);
            StartCoroutine(CountdownToStart());
        }

        public void PauseSession()
        {
            if (currentState == GameState.Playing)
            {
                currentState = GameState.Paused;
                Time.timeScale = 0;
            }
        }

        public void ResumeSession()
        {
            if (currentState == GameState.Paused)
            {
                currentState = GameState.Playing;
                Time.timeScale = 1;
            }
        }

        public TherapyResult EndSession()
        {
            Time.timeScale = 1;
            
            var result = new TherapyResult(GameId)
            {
                success = true,
                status = currentState == GameState.GameOver ? "completed" : "paused",
                durationSeconds = (int)(Time.time - sessionStartTime - pausedTime),
                finalLevel = currentLevel,
                totalScore = score,
                correctResponses = correctHits,
                totalResponses = totalSwings,
                averageReactionTimeMs = reactionTimes.Count > 0 
                    ? reactionTimes.Average() 
                    : 0,
                suppressionEvents = antiSuppressionController.SuppressionCount,
                contrastBalanceUsed = dichopticController.GetContrastBalance(),
                levelHistory = levelHistory
            };

            return result;
        }

        public void UpdateGame()
        {
            if (currentState != GameState.Playing) return;

            // Update timer
            float elapsed = Time.time - sessionStartTime - pausedTime;
            UpdateTimer(elapsed);

            // Check session duration
            if (elapsed >= targetDurationMinutes * 60)
            {
                CompleteSession();
                return;
            }

            // Handle paddle input
            HandlePaddleInput();

            // Move ball
            MoveBall();

            // Check collisions
            CheckCollisions();

            // Update progress
            UpdateProgress();
        }

        void Update()
        {
            UpdateGame();
            
            // Handle anti-suppression response
            if (Input.GetKeyDown(KeyCode.Space) && currentState == GameState.Playing)
            {
                antiSuppressionController.OnPlayerResponse();
            }
        }

        private void HandlePaddleInput()
        {
            float horizontal = Input.GetAxis("Horizontal");
            Vector3 movement = new Vector3(horizontal * paddleSpeed * Time.deltaTime, 0, 0);
            paddle.transform.position += movement;
            
            // Clamp paddle position
            float clampX = 8f;
            Vector3 pos = paddle.transform.position;
            pos.x = Mathf.Clamp(pos.x, -clampX, clampX);
            paddle.transform.position = pos;
        }

        private void MoveBall()
        {
            ball.transform.position += (Vector3)ballVelocity * Time.deltaTime;
            
            // Wall bounces
            Vector3 pos = ball.transform.position;
            if (pos.x <= -9f || pos.x >= 9f)
            {
                ballVelocity.x = -ballVelocity.x;
            }
            if (pos.y >= 5f)
            {
                ballVelocity.y = -ballVelocity.y;
            }
            
            // Ball lost
            if (pos.y < -6f)
            {
                LoseBall();
            }
        }

        private void CheckCollisions()
        {
            // Paddle collision
            if (IsColliding(ball, paddle))
            {
                ballVelocity.y = Mathf.Abs(ballVelocity.y);
                
                // Adjust angle based on hit position
                float hitPoint = (ball.transform.position.x - paddle.transform.position.x) / 2f;
                ballVelocity.x = hitPoint * 5f;
                ballVelocity = ballVelocity.normalized * ballSpeed;
                
                totalSwings++;
                correctHits++;
            }
            
            // Brick collisions
            for (int i = activeBricks.Count - 1; i >= 0; i--)
            {
                if (IsColliding(ball, activeBricks[i]))
                {
                    DestroyBrick(activeBricks[i], i);
                    ballVelocity.y = -ballVelocity.y;
                    break;
                }
            }
        }

        private bool IsColliding(GameObject a, GameObject b)
        {
            if (a == null || b == null) return false;
            
            float dist = Vector3.Distance(a.transform.position, b.transform.position);
            return dist < 1f; // Simple distance check
        }

        private void DestroyBrick(GameObject brick, int index)
        {
            score += 10 * currentLevel;
            levelScore += 10;
            activeBricks.RemoveAt(index);
            Destroy(brick);
            
            UpdateScore();
            
            // Check level complete
            if (activeBricks.Count == 0)
            {
                LevelComplete();
            }
        }

        private void LoseBall()
        {
            lives--;
            
            if (lives <= 0)
            {
                GameOver();
            }
            else
            {
                ResetBall();
            }
        }

        private void ResetBall()
        {
            ball.transform.position = new Vector3(0, 0, 0);
            ballVelocity = new Vector2(UnityEngine.Random.Range(-1f, 1f), -1f).normalized * ballSpeed;
        }

        private void SetupLevel(int level)
        {
            // Clear existing bricks
            foreach (var brick in activeBricks)
            {
                if (brick != null) Destroy(brick);
            }
            activeBricks.Clear();
            
            // Create brick layout based on level
            int rows = Mathf.Min(3 + level / 2, 6);
            int cols = 8;
            
            for (int row = 0; row < rows; row++)
            {
                for (int col = 0; col < cols; col++)
                {
                    Vector3 pos = new Vector3(
                        -7f + col * 2f,
                        4f - row * 0.6f,
                        0
                    );
                    
                    var brick = Instantiate(brickPrefab, pos, Quaternion.identity, brickContainer);
                    
                    // Bricks visible to DOMINANT eye
                    dichopticController.SetObjectForEye(brick, dominantEye);
                    
                    activeBricks.Add(brick);
                }
            }
            
            // Increase ball speed with level
            ballSpeed = 8f + level * 0.5f;
            
            // Record level start
            levelStartTime = Time.time;
            levelScore = 0;
            
            ResetBall();
            UpdateLevel();
        }

        private void LevelComplete()
        {
            currentState = GameState.LevelComplete;
            
            // Record level history
            levelHistory.Add(new LevelProgression
            {
                level = currentLevel,
                startTime = levelStartTime,
                endTime = Time.time,
                score = levelScore,
                passed = true
            });
            
            currentLevel++;
            
            // Small delay before next level
            StartCoroutine(NextLevelDelay());
        }

        private IEnumerator NextLevelDelay()
        {
            yield return new WaitForSeconds(2f);
            SetupLevel(currentLevel);
            currentState = GameState.Playing;
        }

        private IEnumerator CountdownToStart()
        {
            yield return new WaitForSeconds(3f);
            currentState = GameState.Playing;
            ResetBall();
        }

        private void GameOver()
        {
            currentState = GameState.GameOver;
            CompleteSession();
        }

        private void CompleteSession()
        {
            var result = EndSession();
            result.status = "completed";
            
            // Send to JS
            JSBridge.Instance.SendActivityComplete(result);
            OnSessionComplete?.Invoke(result);
        }

        private void OnSuppressionDetected(Eye eye)
        {
            // Flash feedback or adjust difficulty
            Debug.Log($"Suppression detected in {eye} eye");
        }

        private void UpdateProgress()
        {
            float elapsed = Time.time - sessionStartTime - pausedTime;
            
            var progress = new TherapyProgress
            {
                currentLevel = currentLevel,
                elapsedMinutes = elapsed / 60f,
                targetMinutes = targetDurationMinutes,
                progressPercent = (elapsed / (targetDurationMinutes * 60f)) * 100f,
                score = score,
                streakCount = 0
            };
            
            OnProgressUpdate?.Invoke(progress);
            JSBridge.Instance.SendProgress(progress.progressPercent / 100f);
        }

        private void UpdateTimer(float elapsed)
        {
            if (timerText != null)
            {
                int minutes = (int)(elapsed / 60);
                int seconds = (int)(elapsed % 60);
                timerText.text = $"{minutes}:{seconds:D2}";
            }
        }

        private void UpdateScore()
        {
            if (scoreText != null)
            {
                scoreText.text = score.ToString();
            }
        }

        private void UpdateLevel()
        {
            if (levelText != null)
            {
                levelText.text = $"Level {currentLevel}";
            }
        }
    }

    // Extension method for List average
    public static class ListExtensions
    {
        public static float Average(this List<float> list)
        {
            if (list.Count == 0) return 0;
            float sum = 0;
            foreach (var v in list) sum += v;
            return sum / list.Count;
        }
    }
}
