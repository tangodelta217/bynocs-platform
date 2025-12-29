/**
 * BYNOCS Clone - Patients Service
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from './entities/patient.entity';

export interface CreatePatientDto {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    dateOfBirth?: string;
    gender?: string;
}

export interface UpdatePatientDto {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    dateOfBirth?: string;
    gender?: string;
}

@Injectable()
export class PatientsService {
    constructor(
        @InjectRepository(Patient)
        private patientsRepo: Repository<Patient>,
    ) { }

    async create(orgId: string, dto: CreatePatientDto): Promise<Patient> {
        const patient = this.patientsRepo.create({
            orgId,
            ...dto,
            dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
        });
        return this.patientsRepo.save(patient);
    }

    async findAll(orgId: string): Promise<Patient[]> {
        return this.patientsRepo.find({
            where: { orgId, isActive: true },
            order: { lastName: 'ASC', firstName: 'ASC' },
        });
    }

    async findOne(orgId: string, id: string): Promise<Patient> {
        const patient = await this.patientsRepo.findOne({
            where: { id, orgId },
        });
        if (!patient) {
            throw new NotFoundException(`Patient ${id} not found`);
        }
        return patient;
    }

    async update(orgId: string, id: string, dto: UpdatePatientDto): Promise<Patient> {
        const patient = await this.findOne(orgId, id);
        Object.assign(patient, dto);
        if (dto.dateOfBirth) {
            patient.dateOfBirth = new Date(dto.dateOfBirth);
        }
        return this.patientsRepo.save(patient);
    }

    async remove(orgId: string, id: string): Promise<void> {
        const patient = await this.findOne(orgId, id);
        patient.isActive = false;
        await this.patientsRepo.save(patient);
    }
}
