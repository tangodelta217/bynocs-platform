/**
 * BYNOCS - Fusion Check Component
 * Nonius lines verification before stereopsis test
 */

import React, { useRef, useEffect, useState } from 'react';
import { CalibrationData } from './types';

interface FusionCheckProps {
    calibration: CalibrationData;
    onPass: () => void;
    onFail: () => void;
    onSkip: () => void;
}

export const FusionCheck: React.FC<FusionCheckProps> = ({
    calibration,
    onPass,
    onFail,
    onSkip,
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [response, setResponse] = useState<'aligned' | 'misaligned' | null>(null);

    const WIDTH = 400;
    const HEIGHT = 400;

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Black background
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        const centerX = WIDTH / 2;
        const centerY = HEIGHT / 2;
        const lineLength = 60;
        const lineWidth = 3;

        // Draw Nonius lines:
        // Vertical line (left eye only) - RED
        ctx.strokeStyle = calibration.leftEyeColor;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - lineLength);
        ctx.lineTo(centerX, centerY - 5);
        ctx.stroke();

        // Horizontal line (right eye only) - CYAN
        ctx.strokeStyle = calibration.rightEyeColor;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        ctx.moveTo(centerX - lineLength, centerY);
        ctx.lineTo(centerX - 5, centerY);
        ctx.stroke();

        // Add bottom vertical segment (left eye)
        ctx.strokeStyle = calibration.leftEyeColor;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY + 5);
        ctx.lineTo(centerX, centerY + lineLength);
        ctx.stroke();

        // Add right horizontal segment (right eye)
        ctx.strokeStyle = calibration.rightEyeColor;
        ctx.beginPath();
        ctx.moveTo(centerX + 5, centerY);
        ctx.lineTo(centerX + lineLength, centerY);
        ctx.stroke();

        // Small center dot (binocular reference)
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 3, 0, Math.PI * 2);
        ctx.fill();

    }, [calibration]);

    const handleResponse = (isAligned: boolean) => {
        setResponse(isAligned ? 'aligned' : 'misaligned');
        if (isAligned) {
            onPass();
        } else {
            onFail();
        }
    };

    return (
        <div className="fusion-check">
            <h2>Fusion Check</h2>

            <p className="instructions">
                With your anaglyph glasses on, look at the cross below.
                <br />
                You should see a <strong>complete cross (+)</strong> where all four arms meet at the center.
            </p>

            <div className="canvas-container">
                <canvas
                    ref={canvasRef}
                    width={WIDTH}
                    height={HEIGHT}
                    className="fusion-canvas"
                />
            </div>

            <p className="question">
                Do you see a complete, aligned cross with all four arms?
            </p>

            {response === null && (
                <div className="buttons">
                    <button
                        className="btn-yes"
                        onClick={() => handleResponse(true)}
                    >
                        Yes, I see a complete cross
                    </button>
                    <button
                        className="btn-no"
                        onClick={() => handleResponse(false)}
                    >
                        No, lines are misaligned or missing
                    </button>
                </div>
            )}

            {response === 'aligned' && (
                <div className="result success">
                    ✓ Good! Your binocular fusion is working.
                </div>
            )}

            {response === 'misaligned' && (
                <div className="result warning">
                    ⚠ Fusion may be impaired. Results may be affected.
                    <button className="btn-retry" onClick={() => setResponse(null)}>
                        Try Again
                    </button>
                    <button className="btn-continue" onClick={onSkip}>
                        Continue Anyway
                    </button>
                </div>
            )}

            <button className="btn-skip" onClick={onSkip}>
                Skip this check
            </button>

            <style>{`
        .fusion-check {
          text-align: center;
          color: #ffffff;
          padding: 20px;
        }
        
        .fusion-check h2 {
          margin-bottom: 20px;
        }
        
        .instructions {
          color: #aaaaaa;
          margin-bottom: 20px;
          line-height: 1.6;
        }
        
        .canvas-container {
          display: flex;
          justify-content: center;
          margin: 30px 0;
        }
        
        .fusion-canvas {
          border: 1px solid #333;
          border-radius: 8px;
        }
        
        .question {
          font-size: 18px;
          margin-bottom: 20px;
        }
        
        .buttons {
          display: flex;
          justify-content: center;
          gap: 20px;
          margin-bottom: 30px;
        }
        
        .btn-yes, .btn-no, .btn-retry, .btn-continue, .btn-skip {
          padding: 12px 24px;
          border: none;
          border-radius: 8px;
          font-size: 16px;
          cursor: pointer;
          transition: transform 0.2s;
        }
        
        .btn-yes {
          background: #4ecdc4;
          color: #000;
        }
        
        .btn-no {
          background: #ff6b6b;
          color: #fff;
        }
        
        .btn-retry, .btn-continue {
          background: #333;
          color: #fff;
          margin: 10px;
        }
        
        .btn-skip {
          background: transparent;
          color: #666;
          text-decoration: underline;
          margin-top: 20px;
        }
        
        .btn-yes:hover, .btn-no:hover, .btn-retry:hover, .btn-continue:hover {
          transform: translateY(-2px);
        }
        
        .result {
          padding: 20px;
          border-radius: 8px;
          margin: 20px 0;
        }
        
        .result.success {
          background: rgba(78, 205, 196, 0.2);
          color: #4ecdc4;
        }
        
        .result.warning {
          background: rgba(255, 107, 107, 0.2);
          color: #ff6b6b;
        }
      `}</style>
        </div>
    );
};

export default FusionCheck;
