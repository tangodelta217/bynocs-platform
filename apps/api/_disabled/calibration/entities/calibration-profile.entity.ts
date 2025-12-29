/**
 * BYNOCS Clone - Calibration Profile Entity
 * Stores dimension and color calibration settings per user/patient
 */

import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
} from 'typeorm';

import { User } from '../users/entities/user.entity';
import { Patient } from '../patients/entities/patient.entity';

export interface ColorCalibrationData {
    leftEye: {
        color: string;    // Hex color, e.g., "#e74c3c"
        intensity: number; // 0-255
    };
    rightEye: {
        color: string;
        intensity: number;
    };
}

@Entity('calibration_profiles')
@Index(['userId', 'isDefault'])
@Index(['patientId', 'isDefault'])
export class CalibrationProfile {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    /**
     * Organization ID for multi-tenant isolation
     */
    @Column({ type: 'uuid' })
    orgId: string;

    /**
     * User who created this profile (optional)
     */
    @Column({ type: 'uuid', nullable: true })
    userId: string | null;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'userId' })
    user: User | null;

    /**
     * Patient this profile is for (optional)
     * If null, this is a user-level/device profile
     */
    @Column({ type: 'uuid', nullable: true })
    patientId: string | null;

    @ManyToOne(() => Patient)
    @JoinColumn({ name: 'patientId' })
    patient: Patient | null;

    /**
     * Profile name for identification
     */
    @Column({ type: 'varchar', length: 100 })
    name: string;

    /**
     * Pixels per centimeter for dimension conversions.
     * Calculated from the 5cm calibration box.
     */
    @Column({ type: 'float' })
    pixelsPerCm: number;

    /**
     * Visual acuity notation preference
     */
    @Column({ type: 'varchar', length: 10 })
    vaNotation: '6/6' | '20/20';

    /**
     * Color calibration for dichoptic stimuli
     */
    @Column({ type: 'jsonb' })
    colorCalibration: ColorCalibrationData;

    /**
     * Whether this is the default profile for this user/patient
     */
    @Column({ type: 'boolean', default: false })
    isDefault: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
