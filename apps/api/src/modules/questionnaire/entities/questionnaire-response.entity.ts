/**
 * BYNOCS Clone - Questionnaire Response Entity
 */

import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    Index,
    ManyToOne,
    JoinColumn,
} from 'typeorm';
import { Patient } from '../../patients/entities/patient.entity';
import { Session } from '../../sessions/entities/session.entity';

@Entity('questionnaire_responses')
@Index(['patientId', 'createdAt'])
export class QuestionnaireResponse {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    @Index()
    orgId: string;

    @Column()
    @Index()
    patientId: string;

    @ManyToOne(() => Patient)
    @JoinColumn({ name: 'patientId' })
    patient: Patient;

    @Column({ nullable: true })
    sessionId: string;

    @ManyToOne(() => Session, { nullable: true })
    @JoinColumn({ name: 'sessionId' })
    session: Session;

    @Column()
    questionnaireId: string; // e.g., "asthenopia-v1"

    @Column({ type: 'jsonb' })
    answers: Record<string, number>; // { q1: 2, q2: 3, ... }

    @Column({ type: 'float' })
    totalScore: number;

    @Column({ type: 'float' })
    normalizedScore: number; // 0-100 scale

    @Column({ type: 'jsonb', nullable: true })
    categoryScores: Record<string, number>;

    @Column()
    interpretation: string; // "normal", "mild", "moderate", "severe"

    @CreateDateColumn()
    createdAt: Date;
}
