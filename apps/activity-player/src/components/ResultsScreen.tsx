/**
 * BYNOCS Clone - Results Screen Component
 * Displays activity results and allows submission
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useActivityStore } from '../store/activityStore';

interface ResultsScreenProps {
    activityId: string;
    result: Record<string, unknown>;
    onClose: () => void;
}

export function ResultsScreen({ activityId, result, onClose }: ResultsScreenProps) {
    const { t } = useTranslation();
    const { startTime, endTime, patientId, runId, sessionId } = useActivityStore();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const durationSeconds = startTime && endTime
        ? Math.round((endTime.getTime() - startTime.getTime()) / 1000)
        : 0;

    async function handleSubmit() {
        setIsSubmitting(true);

        try {
            // Submit result to API
            const response = await fetch('/api/activity-results', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    activityId,
                    patientId,
                    runId,
                    sessionId,
                    result,
                    durationSeconds,
                }),
            });

            if (response.ok) {
                setSubmitted(true);
            } else {
                throw new Error('Failed to submit result');
            }
        } catch (error) {
            console.error('Failed to submit result:', error);
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="results-screen">
            <div className="results-card">
                <div className="results-header">
                    <span className="success-icon">✓</span>
                    <h2>{t('player.results.title')}</h2>
                    <p>{t('player.results.subtitle')}</p>
                </div>

                {/* Duration */}
                <div className="results-duration">
                    <span className="duration-label">{t('player.results.duration')}</span>
                    <span className="duration-value">
                        {Math.floor(durationSeconds / 60)}:{String(durationSeconds % 60).padStart(2, '0')}
                    </span>
                </div>

                {/* Result Summary */}
                <div className="results-summary">
                    <h3>{t('player.results.summary')}</h3>
                    <dl className="results-list">
                        {Object.entries(result).map(([key, value]) => (
                            <div key={key} className="result-item">
                                <dt>{t(`activities.${activityId}.results.${key}`, key)}</dt>
                                <dd>{formatResultValue(value)}</dd>
                            </div>
                        ))}
                    </dl>
                </div>

                {/* Actions */}
                <div className="results-actions">
                    {!submitted ? (
                        <>
                            <button
                                className="btn btn-secondary"
                                onClick={onClose}
                                disabled={isSubmitting}
                            >
                                {t('player.results.close')}
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? t('player.results.submitting') : t('player.results.submit')}
                            </button>
                        </>
                    ) : (
                        <>
                            <div className="submit-success">
                                <span className="check">✓</span>
                                {t('player.results.submitted')}
                            </div>
                            <button className="btn btn-primary" onClick={onClose}>
                                {t('player.results.finish')}
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

function formatResultValue(value: unknown): string {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'number') {
        return Number.isInteger(value) ? String(value) : value.toFixed(2);
    }
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
}
