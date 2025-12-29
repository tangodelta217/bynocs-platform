/**
 * BYNOCS Clone - Questionnaire Service
 * Handles questionnaire loading, response submission, and scoring
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QuestionnaireResponse } from './entities/questionnaire-response.entity';

interface Question {
    id: string;
    text: string;
    type: string;
    category: string;
    weight: number;
    options: { value: number; label: string }[];
}

interface Questionnaire {
    version: string;
    title: string;
    description: string;
    questions: Question[];
}

export interface SubmitQuestionnaireDto {
    patientId: string;
    sessionId?: string;
    questionnaireId: string;
    answers: Record<string, number>;
}

export interface ScoringResult {
    totalScore: number;
    normalizedScore: number;
    maxPossibleScore: number;
    categoryScores: Record<string, number>;
    interpretation: string;
}

// Asthenopia questionnaire data (embedded for simplicity)
const asthenopiaQuestionnaire: Questionnaire = {
    version: "1.0.0",
    title: "Asthenopia Symptom Questionnaire",
    description: "Screening questionnaire for visual fatigue symptoms",
    questions: [
        {
            id: "q1",
            text: "Do you experience headaches while reading or using screens?",
            type: "frequency",
            category: "headache",
            weight: 1.5,
            options: [
                { value: 0, label: "Never" },
                { value: 1, label: "Rarely (once a month)" },
                { value: 2, label: "Sometimes (weekly)" },
                { value: 3, label: "Often (several times a week)" },
                { value: 4, label: "Always (daily)" }
            ]
        },
        {
            id: "q2",
            text: "Do you feel eye strain or discomfort after prolonged visual tasks?",
            type: "frequency",
            category: "eye_strain",
            weight: 1.5,
            options: [
                { value: 0, label: "Never" },
                { value: 1, label: "Rarely" },
                { value: 2, label: "Sometimes" },
                { value: 3, label: "Often" },
                { value: 4, label: "Always" }
            ]
        },
        {
            id: "q3",
            text: "Do you experience blurred vision while reading?",
            type: "frequency",
            category: "blurred_vision",
            weight: 1.2,
            options: [
                { value: 0, label: "Never" },
                { value: 1, label: "Rarely" },
                { value: 2, label: "Sometimes" },
                { value: 3, label: "Often" },
                { value: 4, label: "Always" }
            ]
        },
        {
            id: "q4",
            text: "Do you see double images when focusing on objects?",
            type: "frequency",
            category: "double_vision",
            weight: 2.0,
            options: [
                { value: 0, label: "Never" },
                { value: 1, label: "Rarely" },
                { value: 2, label: "Sometimes" },
                { value: 3, label: "Often" },
                { value: 4, label: "Always" }
            ]
        },
        {
            id: "q5",
            text: "Do your eyes feel dry or irritated?",
            type: "frequency",
            category: "dryness",
            weight: 1.0,
            options: [
                { value: 0, label: "Never" },
                { value: 1, label: "Rarely" },
                { value: 2, label: "Sometimes" },
                { value: 3, label: "Often" },
                { value: 4, label: "Always" }
            ]
        },
        {
            id: "q6",
            text: "Do you feel general fatigue after visual tasks?",
            type: "frequency",
            category: "fatigue",
            weight: 1.0,
            options: [
                { value: 0, label: "Never" },
                { value: 1, label: "Rarely" },
                { value: 2, label: "Sometimes" },
                { value: 3, label: "Often" },
                { value: 4, label: "Always" }
            ]
        },
        {
            id: "q7",
            text: "Do you have difficulty focusing when switching between near and far objects?",
            type: "frequency",
            category: "eye_strain",
            weight: 1.3,
            options: [
                { value: 0, label: "Never" },
                { value: 1, label: "Rarely" },
                { value: 2, label: "Sometimes" },
                { value: 3, label: "Often" },
                { value: 4, label: "Always" }
            ]
        },
        {
            id: "q8",
            text: "Do you need to take breaks frequently during reading?",
            type: "frequency",
            category: "fatigue",
            weight: 1.0,
            options: [
                { value: 0, label: "Never" },
                { value: 1, label: "Rarely" },
                { value: 2, label: "Sometimes" },
                { value: 3, label: "Often" },
                { value: 4, label: "Always" }
            ]
        }
    ]
};

@Injectable()
export class QuestionnaireService {
    private questionnaires: Map<string, Questionnaire> = new Map();

    constructor(
        @InjectRepository(QuestionnaireResponse)
        private responsesRepo: Repository<QuestionnaireResponse>,
    ) {
        this.questionnaires.set('asthenopia-v1', asthenopiaQuestionnaire);
    }

    getQuestionnaire(id: string): Questionnaire {
        const questionnaire = this.questionnaires.get(id);
        if (!questionnaire) {
            throw new NotFoundException(`Questionnaire ${id} not found`);
        }
        return questionnaire;
    }

    listQuestionnaires(): { id: string; title: string; questionCount: number }[] {
        return Array.from(this.questionnaires.entries()).map(([id, q]) => ({
            id,
            title: q.title,
            questionCount: q.questions.length,
        }));
    }

    async submit(orgId: string, dto: SubmitQuestionnaireDto): Promise<QuestionnaireResponse> {
        const questionnaire = this.getQuestionnaire(dto.questionnaireId);
        const scoring = this.calculateScore(questionnaire, dto.answers);

        const response = this.responsesRepo.create({
            orgId,
            patientId: dto.patientId,
            sessionId: dto.sessionId,
            questionnaireId: dto.questionnaireId,
            answers: dto.answers,
            totalScore: scoring.totalScore,
            normalizedScore: scoring.normalizedScore,
            categoryScores: scoring.categoryScores,
            interpretation: scoring.interpretation,
        });

        return this.responsesRepo.save(response);
    }

    async findByPatient(orgId: string, patientId: string): Promise<QuestionnaireResponse[]> {
        return this.responsesRepo.find({
            where: { orgId, patientId },
            order: { createdAt: 'DESC' },
        });
    }

    async findOne(id: string): Promise<QuestionnaireResponse> {
        const response = await this.responsesRepo.findOne({ where: { id } });
        if (!response) {
            throw new NotFoundException(`Response ${id} not found`);
        }
        return response;
    }

    /**
     * Calculate Asthenopia Score
     * 
     * Algorithm:
     * 1. For each answered question, multiply answer value by weight
     * 2. Sum all weighted scores
     * 3. Normalize to 0-100 scale
     * 4. Categorize into severity levels
     */
    calculateScore(questionnaire: Questionnaire, answers: Record<string, number>): ScoringResult {
        let totalScore = 0;
        let maxPossibleScore = 0;
        const categoryScores: Record<string, { score: number; max: number }> = {};

        for (const question of questionnaire.questions) {
            const answerValue = answers[question.id];
            const maxOptionValue = Math.max(...question.options.map(o => o.value));
            const weight = question.weight || 1;

            const questionMaxScore = maxOptionValue * weight;
            maxPossibleScore += questionMaxScore;

            if (!categoryScores[question.category]) {
                categoryScores[question.category] = { score: 0, max: 0 };
            }
            categoryScores[question.category].max += questionMaxScore;

            if (answerValue !== undefined && answerValue !== null) {
                const weightedScore = answerValue * weight;
                totalScore += weightedScore;
                categoryScores[question.category].score += weightedScore;
            }
        }

        const normalizedScore = maxPossibleScore > 0
            ? Math.round((totalScore / maxPossibleScore) * 100)
            : 0;

        const categoryPercentages: Record<string, number> = {};
        for (const [category, data] of Object.entries(categoryScores)) {
            categoryPercentages[category] = data.max > 0
                ? Math.round((data.score / data.max) * 100)
                : 0;
        }

        const interpretation = this.getInterpretation(normalizedScore);

        return {
            totalScore: Math.round(totalScore * 10) / 10,
            normalizedScore,
            maxPossibleScore,
            categoryScores: categoryPercentages,
            interpretation,
        };
    }

    private getInterpretation(normalizedScore: number): string {
        if (normalizedScore <= 20) return 'normal';
        if (normalizedScore <= 40) return 'mild';
        if (normalizedScore <= 60) return 'moderate';
        return 'severe';
    }
}
