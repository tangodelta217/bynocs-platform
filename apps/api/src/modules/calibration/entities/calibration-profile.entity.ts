/**
 * BYNOCS Clone - Calibration Entity
 * Stores visual calibration profiles for patients
 */

import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
    ManyToOne,
    JoinColumn,
} from 'typeorm';
import { Patient } from '../../patients/entities/patient.entity';

export type AnaglyphMode = 'none' | 'red-cyan' | 'red-blue' | 'red-green';

@Entity('calibration_profiles')
@Index(['patientId'])
export class CalibrationProfile {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    @Index()
    orgId: string;

    @Column()
    patientId: string;

    @ManyToOne(() => Patient)
    @JoinColumn({ name: 'patientId' })
    patient: Patient;

    @Column({ default: 'Default' })
    name: string;

    /** Viewing distance in centimeters */
    @Column({ type: 'float', default: 60 })
    viewingDistanceCm: number;

    /** Interpupillary distance in millimeters */
    @Column({ type: 'float', default: 63 })
    ipdMm: number;

    /** Screen width in centimeters (for pxPerDegree calculation) */
    @Column({ type: 'float', default: 50 })
    screenWidthCm: number;

    /** Anaglyph mode for dichoptic activities */
    @Column({ type: 'varchar', default: 'none' })
    anaglyphMode: AnaglyphMode;

    /** Left eye brightness (0-1) */
    @Column({ type: 'float', default: 1.0 })
    eyeBrightnessLeft: number;

    /** Right eye brightness (0-1) */
    @Column({ type: 'float', default: 1.0 })
    eyeBrightnessRight: number;

    /** Left eye contrast (0-1) */
    @Column({ type: 'float', default: 1.0 })
    eyeContrastLeft: number;

    /** Right eye contrast (0-1) */
    @Column({ type: 'float', default: 1.0 })
    eyeContrastRight: number;

    /** Is this the default profile for the patient? */
    @Column({ default: true })
    isDefault: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
