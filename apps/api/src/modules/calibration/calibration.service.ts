/**
 * BYNOCS Clone - Calibration Service
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CalibrationProfile, AnaglyphMode } from './entities/calibration-profile.entity';

export interface CreateCalibrationDto {
    patientId: string;
    name?: string;
    viewingDistanceCm?: number;
    ipdMm?: number;
    screenWidthCm?: number;
    anaglyphMode?: AnaglyphMode;
    eyeBrightnessLeft?: number;
    eyeBrightnessRight?: number;
    eyeContrastLeft?: number;
    eyeContrastRight?: number;
    isDefault?: boolean;
}

export interface UpdateCalibrationDto extends Partial<CreateCalibrationDto> { }

@Injectable()
export class CalibrationService {
    constructor(
        @InjectRepository(CalibrationProfile)
        private repo: Repository<CalibrationProfile>,
    ) { }

    /**
     * Create new calibration profile
     */
    async create(orgId: string, dto: CreateCalibrationDto): Promise<CalibrationProfile> {
        // If this is set as default, unset other defaults for this patient
        if (dto.isDefault !== false) {
            await this.repo.update(
                { orgId, patientId: dto.patientId },
                { isDefault: false },
            );
        }

        const profile = this.repo.create({
            orgId,
            ...dto,
            isDefault: dto.isDefault !== false,
        });

        return this.repo.save(profile);
    }

    /**
     * Get all profiles for a patient
     */
    async findByPatient(orgId: string, patientId: string): Promise<CalibrationProfile[]> {
        return this.repo.find({
            where: { orgId, patientId },
            order: { isDefault: 'DESC', createdAt: 'DESC' },
        });
    }

    /**
     * Get default profile for a patient
     */
    async findDefault(orgId: string, patientId: string): Promise<CalibrationProfile | null> {
        return this.repo.findOne({
            where: { orgId, patientId, isDefault: true },
        });
    }

    /**
     * Get profile by ID
     */
    async findOne(id: string): Promise<CalibrationProfile> {
        const profile = await this.repo.findOne({ where: { id } });
        if (!profile) {
            throw new NotFoundException(`Calibration profile ${id} not found`);
        }
        return profile;
    }

    /**
     * Update profile
     */
    async update(id: string, dto: UpdateCalibrationDto): Promise<CalibrationProfile> {
        const profile = await this.findOne(id);

        // If setting as default, unset other defaults
        if (dto.isDefault) {
            await this.repo.update(
                { orgId: profile.orgId, patientId: profile.patientId },
                { isDefault: false },
            );
        }

        Object.assign(profile, dto);
        return this.repo.save(profile);
    }

    /**
     * Delete profile
     */
    async remove(id: string): Promise<void> {
        const profile = await this.findOne(id);
        await this.repo.remove(profile);
    }

    /**
     * Get or create default profile for patient
     */
    async getOrCreateDefault(orgId: string, patientId: string): Promise<CalibrationProfile> {
        let profile = await this.findDefault(orgId, patientId);

        if (!profile) {
            profile = await this.create(orgId, {
                patientId,
                name: 'Default',
                isDefault: true,
            });
        }

        return profile;
    }
}
