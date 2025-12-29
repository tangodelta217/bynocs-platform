/**
 * BYNOCS Clone - Patient Entity
 * Core entity for patient data
 */

import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
} from 'typeorm';

@Entity('patients')
@Index(['orgId', 'email'], { unique: true })
export class Patient {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    @Index()
    orgId: string;

    @Column()
    firstName: string;

    @Column()
    lastName: string;

    @Column()
    email: string;

    @Column({ nullable: true })
    phone?: string;

    @Column({ type: 'date', nullable: true })
    dateOfBirth?: Date;

    @Column({ nullable: true })
    gender?: string;

    @Column({ default: true })
    isActive: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
