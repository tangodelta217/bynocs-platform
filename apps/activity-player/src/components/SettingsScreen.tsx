/**
 * BYNOCS Clone - Settings Screen Component
 * Dynamic settings form generated from activity schema
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCalibrationStore } from '../store/calibrationStore';

export interface SettingsField {
    key: string;
    type: 'number' | 'select' | 'checkbox' | 'slider';
    label: string;
    description?: string;
    default?: unknown;
    min?: number;
    max?: number;
    step?: number;
    options?: { value: string | number; label: string }[];
    unit?: string;
    showInSettings?: boolean;
}

export interface SettingsSchema {
    fields: SettingsField[];
    groups?: { name: string; fields: string[] }[];
}

interface SettingsScreenProps {
    activityId: string;
    settingsSchema: SettingsSchema;
    defaultSettings: Record<string, unknown>;
    onConfirm: (settings: Record<string, unknown>) => void;
}

export function SettingsScreen({
    activityId,
    settingsSchema,
    defaultSettings,
    onConfirm,
}: SettingsScreenProps) {
    const { t } = useTranslation();
    const calibration = useCalibrationStore((s) => s.calibration);

    const [settings, setSettings] = useState<Record<string, unknown>>({ ...defaultSettings });
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Filter fields to only show those marked for settings screen
    const visibleFields = settingsSchema.fields.filter((f) => f.showInSettings !== false);

    function handleFieldChange(key: string, value: unknown) {
        setSettings((prev) => ({ ...prev, [key]: value }));
        setErrors((prev) => ({ ...prev, [key]: '' }));
    }

    function validateSettings(): boolean {
        const newErrors: Record<string, string> = {};

        for (const field of visibleFields) {
            const value = settings[field.key];

            if (field.type === 'number' || field.type === 'slider') {
                const numValue = Number(value);
                if (field.min !== undefined && numValue < field.min) {
                    newErrors[field.key] = t('player.settings.errorMin', { min: field.min });
                }
                if (field.max !== undefined && numValue > field.max) {
                    newErrors[field.key] = t('player.settings.errorMax', { max: field.max });
                }
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    function handleStart() {
        if (validateSettings()) {
            // Add calibration data to settings
            const finalSettings = {
                ...settings,
                calibration: {
                    pixelsPerCm: calibration?.pixelsPerCm ?? 38.4,
                    vaNotation: calibration?.vaNotation ?? '6/6',
                    leftEyeColor: calibration?.leftEye?.color ?? '#e74c3c',
                    leftEyeIntensity: calibration?.leftEye?.intensity ?? 200,
                    rightEyeColor: calibration?.rightEye?.color ?? '#00b7eb',
                    rightEyeIntensity: calibration?.rightEye?.intensity ?? 200,
                },
            };
            onConfirm(finalSettings);
        }
    }

    function renderField(field: SettingsField) {
        const value = settings[field.key] ?? field.default;

        switch (field.type) {
            case 'number':
                return (
                    <input
                        type="number"
                        className="settings-input"
                        value={value as number}
                        min={field.min}
                        max={field.max}
                        step={field.step || 1}
                        onChange={(e) => handleFieldChange(field.key, Number(e.target.value))}
                    />
                );

            case 'slider':
                return (
                    <div className="slider-container">
                        <input
                            type="range"
                            className="settings-slider"
                            value={value as number}
                            min={field.min}
                            max={field.max}
                            step={field.step || 1}
                            onChange={(e) => handleFieldChange(field.key, Number(e.target.value))}
                        />
                        <span className="slider-value">
                            {value as number} {field.unit}
                        </span>
                    </div>
                );

            case 'select':
                return (
                    <select
                        className="settings-select"
                        value={value as string}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                    >
                        {field.options?.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                );

            case 'checkbox':
                return (
                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            checked={value as boolean}
                            onChange={(e) => handleFieldChange(field.key, e.target.checked)}
                        />
                        <span className="checkbox-text">{field.label}</span>
                    </label>
                );

            default:
                return null;
        }
    }

    return (
        <div className="settings-screen">
            <div className="settings-card">
                <h2>{t('player.settings.title')}</h2>
                <p className="settings-description">{t(`activities.${activityId}.description`)}</p>

                <div className="settings-form">
                    {visibleFields.map((field) => (
                        <div key={field.key} className="settings-field">
                            {field.type !== 'checkbox' && (
                                <label className="field-label">
                                    {t(`activities.${activityId}.settings.${field.key}`, field.label)}
                                    {field.unit && <span className="field-unit">({field.unit})</span>}
                                </label>
                            )}

                            {renderField(field)}

                            {field.description && (
                                <p className="field-description">
                                    {t(`activities.${activityId}.settings.${field.key}Desc`, field.description)}
                                </p>
                            )}

                            {errors[field.key] && (
                                <p className="field-error">{errors[field.key]}</p>
                            )}
                        </div>
                    ))}
                </div>

                {/* Calibration Summary */}
                <div className="calibration-summary">
                    <h3>{t('player.settings.calibration')}</h3>
                    <dl>
                        <dt>{t('player.settings.pixelsPerCm')}</dt>
                        <dd>{calibration?.pixelsPerCm?.toFixed(2) ?? 'Not calibrated'} px/cm</dd>

                        <dt>{t('player.settings.notation')}</dt>
                        <dd>{calibration?.vaNotation ?? '6/6'}</dd>
                    </dl>
                </div>

                <div className="settings-actions">
                    <button className="btn btn-primary btn-large" onClick={handleStart}>
                        {t('player.startActivity')}
                    </button>
                </div>
            </div>
        </div>
    );
}
