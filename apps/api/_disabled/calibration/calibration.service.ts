/**
 * BYNOCS Clone - Calibration Service (API)
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CalibrationProfile, ColorCalibrationData } from './entities/calibration-profile.entity';

export interface CreateCalibrationProfileDto {
    name: string;
    pixelsPerCm: number;
    vaNotation: '6/6' | '20/20';
    colorCalibration: ColorCalibrationData;
    isDefault?: boolean;
    patientId?: string;
}

@Injectable()
export class CalibrationService {
    constructor(
        @InjectRepository(CalibrationProfile)
        private profileRepository: Repository<CalibrationProfile>,
    ) { }

    async findAll(
        orgId: string,
        userId?: string,
        patientId?: string,
    ): Promise<CalibrationProfile[]> {
        const query = this.profileRepository.createQueryBuilder('profile')
            .where('profile.orgId = :orgId', { orgId });

        if (patientId) {
            query.andWhere('profile.patientId = :patientId', { patientId });
        } else if (userId) {
            query.andWhere('profile.userId = :userId', { userId });
        }

        return query.orderBy('profile.createdAt', 'DESC').getMany();
    }

    async findOne(id: string, orgId: string): Promise<CalibrationProfile> {
        const profile = await this.profileRepository.findOne({
            where: { id, orgId },
        });

        if (!profile) {
            throw new NotFoundException(`Calibration profile ${id} not found`);
        }

        return profile;
    }

    async create(
        orgId: string,
        userId: string,
        dto: CreateCalibrationProfileDto,
    ): Promise<CalibrationProfile> {
        // If setting as default, unset other defaults
        if (dto.isDefault) {
            await this.unsetDefaults(orgId, userId, dto.patientId);
        }

        const profile = this.profileRepository.create({
            orgId,
            userId,
            patientId: dto.patientId || null,
            name: dto.name,
            pixelsPerCm: dto.pixelsPerCm,
            vaNotation: dto.vaNotation,
            colorCalibration: dto.colorCalibration,
            isDefault: dto.isDefault ?? false,
        });

        return this.profileRepository.save(profile);
    }

    async update(
        id: string,
        orgId: string,
        userId: string,
        dto: CreateCalibrationProfileDto,
    ): Promise<CalibrationProfile> {
        const profile = await this.findOne(id, orgId);

        // If setting as default, unset other defaults
        if (dto.isDefault && !profile.isDefault) {
            await this.unsetDefaults(orgId, userId, dto.patientId);
        }

        Object.assign(profile, {
            name: dto.name,
            pixelsPerCm: dto.pixelsPerCm,
            vaNotation: dto.vaNotation,
            colorCalibration: dto.colorCalibration,
            isDefault: dto.isDefault ?? profile.isDefault,
        });

        return this.profileRepository.save(profile);
    }

    async delete(id: string, orgId: string): Promise<void> {
        const profile = await this.findOne(id, orgId);
        await this.profileRepository.remove(profile);
    }

    private async unsetDefaults(
        orgId: string,
        userId: string,
        patientId?: string,
    ): Promise<void> {
        const query = this.profileRepository.createQueryBuilder()
            .update(CalibrationProfile)
            .set({ isDefault: false })
            .where('orgId = :orgId', { orgId })
            .andWhere('isDefault = true');

        if (patientId) {
            query.andWhere('patientId = :patientId', { patientId });
        } else {
            query.andWhere('userId = :userId', { userId });
        }

        await query.execute();
    }
}
