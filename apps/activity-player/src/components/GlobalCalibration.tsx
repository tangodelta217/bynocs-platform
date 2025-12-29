/**
 * BYNOCS Clone - Global Calibration Wizard
 * Matches original BYNOCS design exactly
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import './GlobalCalibration.css';

interface CalibrationData {
    // Dimension
    pxPerCm: number;
    visualAcuityNotation: 'meter' | 'feet';

    // Colour
    leftEyeColor: string;
    rightEyeColor: string;
    leftEyeBrightness: number;
    rightEyeBrightness: number;

    // Metadata
    calibratedAt: string;
}

interface GlobalCalibrationProps {
    onComplete: (data: CalibrationData) => void;
    onCancel: () => void;
}

type Tab = 'dimension' | 'colour';
type ColourMode = 'manual' | 'codes';

const DEFAULT_COLORS = {
    left: { name: 'Blue', hex: '#0000FF' },
    right: { name: 'Red', hex: '#FF0000' },
};

const COLOR_OPTIONS = [
    { name: 'Blue', hex: '#0000FF' },
    { name: 'Red', hex: '#FF0000' },
    { name: 'Green', hex: '#00FF00' },
    { name: 'Cyan', hex: '#00FFFF' },
];

export const GlobalCalibration: React.FC<GlobalCalibrationProps> = ({
    onComplete,
    onCancel,
}) => {
    const [tab, setTab] = useState<Tab>('dimension');
    const [colourMode, setColourMode] = useState<ColourMode>('manual');

    // Dimension state
    const [boxSize, setBoxSize] = useState(150); // pixels
    const [notation, setNotation] = useState<'meter' | 'feet'>('meter');

    // Colour state
    const [leftColor, setLeftColor] = useState(DEFAULT_COLORS.left);
    const [rightColor, setRightColor] = useState(DEFAULT_COLORS.right);
    const [leftBrightness, setLeftBrightness] = useState(255);
    const [rightBrightness, setRightBrightness] = useState(255);
    const [leftHex, setLeftHex] = useState('#0000FF');
    const [rightHex, setRightHex] = useState('#FF0000');

    const boxRef = useRef<HTMLDivElement>(null);

    // Target: 5cm = approximately 189px at 96dpi, but user adjusts with ruler
    const TARGET_CM = 5;

    // Keyboard handling for box resize
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (tab !== 'dimension') return;

            if (e.code === 'ArrowRight') {
                e.preventDefault();
                setBoxSize(s => Math.min(s + 2, 400));
            } else if (e.code === 'ArrowLeft') {
                e.preventDefault();
                setBoxSize(s => Math.max(s - 2, 50));
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [tab]);

    const handleContinue = () => {
        if (tab === 'dimension') {
            setTab('colour');
        }
    };

    const handleSave = () => {
        const pxPerCm = boxSize / TARGET_CM;

        const data: CalibrationData = {
            pxPerCm,
            visualAcuityNotation: notation,
            leftEyeColor: colourMode === 'codes' ? leftHex : leftColor.hex,
            rightEyeColor: colourMode === 'codes' ? rightHex : rightColor.hex,
            leftEyeBrightness: leftBrightness,
            rightEyeBrightness: rightBrightness,
            calibratedAt: new Date().toISOString(),
        };

        // Save to localStorage
        localStorage.setItem('bynocs_global_calibration', JSON.stringify(data));

        onComplete(data);
    };

    const getColorWithBrightness = (baseColor: string, brightness: number): string => {
        // Convert hex to RGB, apply brightness, return rgba
        const hex = baseColor.replace('#', '');
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);

        const factor = brightness / 255;
        return `rgba(${Math.round(r * factor)}, ${Math.round(g * factor)}, ${Math.round(b * factor)}, 1)`;
    };

    return (
        <div className="global-calibration">
            <div className="calibration-modal">
                <h1>Global Calibration Settings</h1>

                {/* Tabs */}
                <div className="tabs">
                    <button
                        className={`tab ${tab === 'dimension' ? 'active' : ''}`}
                        onClick={() => setTab('dimension')}
                    >
                        Calibration Dimension
                    </button>
                    <button
                        className={`tab ${tab === 'colour' ? 'active' : ''}`}
                        onClick={() => setTab('colour')}
                    >
                        Calibration Colour
                    </button>
                </div>

                {/* Dimension Tab */}
                {tab === 'dimension' && (
                    <div className="tab-content dimension-tab">
                        <p className="instructions">
                            Please click and resize the box below with arrow keys. The box size can be
                            increased by pressing right the arrow key and decreased by pressing the left
                            key. The box should be sized 5cm x 5cm (2inch x 2inch) as measured with a
                            physical ruler.
                        </p>

                        <div
                            ref={boxRef}
                            className="calibration-box"
                            style={{ width: boxSize, height: boxSize }}
                            tabIndex={0}
                        >
                            <div className="grid-lines">
                                <div className="line vertical" style={{ left: '50%' }} />
                                <div className="line horizontal" style={{ top: '50%' }} />
                            </div>
                        </div>

                        <p className="note">
                            <strong>Note:</strong> If the width and the height is not adjusted to 5cms (2inches), there could be
                            discrepancy in results.
                        </p>

                        <div className="notation-selector">
                            <span>Select Visual Acuity Notation:</span>
                            <label>
                                <input
                                    type="radio"
                                    name="notation"
                                    checked={notation === 'meter'}
                                    onChange={() => setNotation('meter')}
                                />
                                Meter (6/6)
                            </label>
                            <label>
                                <input
                                    type="radio"
                                    name="notation"
                                    checked={notation === 'feet'}
                                    onChange={() => setNotation('feet')}
                                />
                                Feet (20/20)
                            </label>
                        </div>

                        <button className="btn-primary" onClick={handleContinue}>
                            Continue
                        </button>
                    </div>
                )}

                {/* Colour Tab */}
                {tab === 'colour' && (
                    <div className="tab-content colour-tab">
                        <div className="colour-mode-selector">
                            <label>
                                <input
                                    type="radio"
                                    name="colourMode"
                                    checked={colourMode === 'manual'}
                                    onChange={() => setColourMode('manual')}
                                />
                                Manually select colours
                            </label>
                            <label>
                                <input
                                    type="radio"
                                    name="colourMode"
                                    checked={colourMode === 'codes'}
                                    onChange={() => setColourMode('codes')}
                                />
                                I have colour codes
                            </label>
                        </div>

                        {colourMode === 'manual' && (
                            <>
                                <p className="instructions">
                                    Step 1: Please select colours according to your anaglyph glasses. Close the left eye. With the right eye you are
                                    supposed to see only the right eye color. If left eye colour is visible, move the slider till it becomes invisible.
                                    Repeat the procedure on the other eye.
                                </p>
                                <p className="instructions">
                                    Step 2: Now open both the eyes. You are expected to see both the coloured circles equally bright. If one of the
                                    circle is brighter, then move the slider of the brighter coloured circle until it matches that of the other circle.
                                </p>
                            </>
                        )}

                        <div className="colour-controls">
                            <div className="eye-control left">
                                <span className="eye-label">Left Eye</span>
                                {colourMode === 'manual' ? (
                                    <select
                                        value={leftColor.name}
                                        onChange={(e) => {
                                            const color = COLOR_OPTIONS.find(c => c.name === e.target.value);
                                            if (color) setLeftColor(color);
                                        }}
                                    >
                                        {COLOR_OPTIONS.map(c => (
                                            <option key={c.name} value={c.name}>{c.name}</option>
                                        ))}
                                    </select>
                                ) : (
                                    <div className="hex-display">{leftHex}</div>
                                )}
                            </div>

                            <div className="circles-container">
                                <svg viewBox="0 0 300 200" className="anaglyph-circles">
                                    {/* Left eye circle */}
                                    <circle
                                        cx="120"
                                        cy="100"
                                        r="80"
                                        fill={getColorWithBrightness(
                                            colourMode === 'codes' ? leftHex : leftColor.hex,
                                            leftBrightness
                                        )}
                                    />
                                    {/* Right eye circle */}
                                    <circle
                                        cx="180"
                                        cy="100"
                                        r="80"
                                        fill={getColorWithBrightness(
                                            colourMode === 'codes' ? rightHex : rightColor.hex,
                                            rightBrightness
                                        )}
                                        style={{ mixBlendMode: 'screen' }}
                                    />
                                </svg>
                            </div>

                            <div className="eye-control right">
                                <span className="eye-label">Right Eye</span>
                                {colourMode === 'manual' ? (
                                    <select
                                        value={rightColor.name}
                                        onChange={(e) => {
                                            const color = COLOR_OPTIONS.find(c => c.name === e.target.value);
                                            if (color) setRightColor(color);
                                        }}
                                    >
                                        {COLOR_OPTIONS.map(c => (
                                            <option key={c.name} value={c.name}>{c.name}</option>
                                        ))}
                                    </select>
                                ) : (
                                    <div className="hex-display">{rightHex}</div>
                                )}
                            </div>
                        </div>

                        {colourMode === 'manual' && (
                            <div className="brightness-controls">
                                <div className="slider-group">
                                    <span>Slider - Left eye colour</span>
                                    <div className="slider-row">
                                        <input
                                            type="number"
                                            value={leftBrightness}
                                            onChange={(e) => setLeftBrightness(Math.min(255, Math.max(0, parseInt(e.target.value) || 0)))}
                                            min="0"
                                            max="255"
                                        />
                                        <button onClick={() => setLeftBrightness(b => Math.max(0, b - 5))}>-</button>
                                        <button onClick={() => setLeftBrightness(b => Math.min(255, b + 5))}>+</button>
                                    </div>
                                </div>

                                <div className="slider-group">
                                    <span>Slider - Right eye colour</span>
                                    <div className="slider-row">
                                        <input
                                            type="number"
                                            value={rightBrightness}
                                            onChange={(e) => setRightBrightness(Math.min(255, Math.max(0, parseInt(e.target.value) || 0)))}
                                            min="0"
                                            max="255"
                                        />
                                        <button onClick={() => setRightBrightness(b => Math.max(0, b - 5))}>-</button>
                                        <button onClick={() => setRightBrightness(b => Math.min(255, b + 5))}>+</button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {colourMode === 'codes' && (
                            <div className="hex-inputs">
                                <div className="hex-input-group">
                                    <label>Left Eye</label>
                                    <input
                                        type="text"
                                        value={leftHex}
                                        onChange={(e) => setLeftHex(e.target.value)}
                                        placeholder="#0000FF"
                                    />
                                </div>
                                <div className="hex-input-group">
                                    <label>Right Eye</label>
                                    <input
                                        type="text"
                                        value={rightHex}
                                        onChange={(e) => setRightHex(e.target.value)}
                                        placeholder="#FF0000"
                                    />
                                </div>
                            </div>
                        )}

                        <button className="btn-primary" onClick={handleSave}>
                            Save Calibration
                        </button>
                    </div>
                )}

                <button className="btn-cancel" onClick={onCancel}>
                    Cancel
                </button>
            </div>
        </div>
    );
};

export default GlobalCalibration;
