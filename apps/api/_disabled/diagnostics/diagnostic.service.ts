/**
 * BYNOCS Clone - Diagnostic Service
 * API service for managing diagnostic runs
 */

import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { DiagnosticRun } from './entities/diagnostic-run.entity';
import { DiagnosticTestResult } from './entities/diagnostic-test-result.entity';
import { LicenseService, DIAGNOSTIC_LICENSE_COSTS } from '../licenses/license.service';
import { PatientService } from '../patients/patient.service';

export interface StartDiagnosticDto {
    patientId: string;
    packageId: 'lite' | 'comprehensive';
}

export interface SubmitTestResultDto {
    activityId: string;
    settings: Record<string, unknown>;
    result: Record<string, unknown>;
    durationSeconds: number;
}

const LITE_ACTIVITIES = ['heterophoria', 'accommodation', 'vergence-divergence', 'vergence-convergence'];
const COMPREHENSIVE_ACTIVITIES = [
    ...LITE_ACTIVITIES,
    'w4dt',
    'colour-vision',
    'stereopsis-near',
    'stereopsis-distance',
    'visual-functions',
    'eye-movements-saccades',
    'eye-movements-pursuits',
    'visual-memory',
    'aniseikonia',
    'eom-function',
];

@Injectable()
export class DiagnosticService {
    constructor(
        @InjectRepository(DiagnosticRun)
        private runRepository: Repository<DiagnosticRun>,
        @InjectRepository(DiagnosticTestResult)
        private resultRepository: Repository<DiagnosticTestResult>,
        private licenseService: LicenseService,
        private patientService: PatientService,
        private dataSource: DataSource,
    ) { }

    async getPackages() {
        return [
            {
                id: 'lite',
                name: 'BYNOCS Lite',
                licenseCost: DIAGNOSTIC_LICENSE_COSTS.lite,
                activityIds: LITE_ACTIVITIES,
                activityCount: LITE_ACTIVITIES.length,
            },
            {
                id: 'comprehensive',
                name: 'BYNOCS Comprehensive',
                licenseCost: DIAGNOSTIC_LICENSE_COSTS.comprehensive,
                activityIds: COMPREHENSIVE_ACTIVITIES,
                activityCount: COMPREHENSIVE_ACTIVITIES.length,
            },
        ];
    }

    async startDiagnosticRun(
        orgId: string,
        userId: string,
        dto: StartDiagnosticDto,
    ): Promise<DiagnosticRun> {
        // Verify patient exists and belongs to org
        const patient = await this.patientService.findOne(dto.patientId, orgId);
        if (!patient) {
            throw new BadRequestException('Patient not found');
        }

        // Get license cost
        const licenseCost = DIAGNOSTIC_LICENSE_COSTS[dto.packageId];
        if (!licenseCost) {
            throw new BadRequestException('Invalid package ID');
        }

        // Reserve licenses atomically
        const licenseResult = await this.licenseService.reserveLicenses(
            orgId,
            licenseCost,
            `BYNOCS ${dto.packageId === 'lite' ? 'Lite' : 'Comprehensive'} diagnostic run`,
            userId,
            '', // correlationId will be set after run created
        );

        try {
            // Create diagnostic run
            const activityIds = dto.packageId === 'lite' ? LITE_ACTIVITIES : COMPREHENSIVE_ACTIVITIES;

            const run = this.runRepository.create({
                orgId,
                patientId: dto.patientId,
                startedById: userId,
                packageId: dto.packageId,
                status: 'in_progress',
                localeUsed: 'en-US',
                licensesReserved: licenseCost,
                activityOrder: activityIds,
            });

            const savedRun = await this.runRepository.save(run);

            // Create pending test results for each activity
            const testResults = activityIds.map((activityId, index) =>
                this.resultRepository.create({
                    runId: savedRun.id,
                    activityId,
                    activityOrder: index,
                    status: 'pending',
                }),
            );

            await this.resultRepository.save(testResults);

            return savedRun;
        } catch (error) {
            // Release licenses if run creation fails
            await this.licenseService.releaseReservedLicenses(
                orgId,
                licenseCost,
                'Run creation failed - releasing licenses',
                userId,
                licenseResult.transactionId,
            );
            throw error;
        }
    }

    async submitTestResult(
        runId: string,
        orgId: string,
        userId: string,
        dto: SubmitTestResultDto,
    ): Promise<DiagnosticTestResult> {
        const run = await this.runRepository.findOne({
            where: { id: runId, orgId },
        });

        if (!run) {
            throw new BadRequestException('Diagnostic run not found');
        }

        if (run.status !== 'in_progress') {
            throw new ConflictException('Diagnostic run is not in progress');
        }

        // Find the test result record
        const testResult = await this.resultRepository.findOne({
            where: { runId, activityId: dto.activityId },
        });

        if (!testResult) {
            throw new BadRequestException('Test result not found');
        }

        // Update the result
        testResult.status = 'completed';
        testResult.settings = dto.settings;
        testResult.result = dto.result;
        testResult.durationSeconds = dto.durationSeconds;
        testResult.completedAt = new Date();

        return this.resultRepository.save(testResult);
    }

    async completeRun(
        runId: string,
        orgId: string,
        userId: string,
    ): Promise<DiagnosticRun> {
        const run = await this.runRepository.findOne({
            where: { id: runId, orgId },
            relations: ['testResults'],
        });

        if (!run) {
            throw new BadRequestException('Diagnostic run not found');
        }

        // Consume the reserved licenses
        await this.licenseService.consumeReservedLicenses(
            orgId,
            run.licensesReserved,
            `BYNOCS ${run.packageId === 'lite' ? 'Lite' : 'Comprehensive'} diagnostic run completed`,
            userId,
            runId,
        );

        // Update run status
        run.status = 'completed';
        run.completedAt = new Date();

        // Update patient's lastDiagnosticAt
        await this.patientService.updateLastDiagnostic(run.patientId, orgId);

        return this.runRepository.save(run);
    }

    async cancelRun(
        runId: string,
        orgId: string,
        userId: string,
    ): Promise<void> {
        const run = await this.runRepository.findOne({
            where: { id: runId, orgId },
        });

        if (!run) {
            throw new BadRequestException('Diagnostic run not found');
        }

        if (run.status !== 'in_progress') {
            throw new ConflictException('Can only cancel in-progress runs');
        }

        // Release reserved licenses
        await this.licenseService.releaseReservedLicenses(
            orgId,
            run.licensesReserved,
            'Diagnostic run cancelled',
            userId,
            runId,
        );

        // Update run status
        run.status = 'cancelled';
        await this.runRepository.save(run);
    }

    async getRun(runId: string, orgId: string): Promise<DiagnosticRun> {
        const run = await this.runRepository.findOne({
            where: { id: runId, orgId },
            relations: ['testResults', 'startedBy'],
        });

        if (!run) {
            throw new BadRequestException('Diagnostic run not found');
        }

        return run;
    }

    async getRunsByPatient(
        patientId: string,
        orgId: string,
    ): Promise<DiagnosticRun[]> {
        return this.runRepository.find({
            where: { patientId, orgId },
            relations: ['testResults'],
            order: { createdAt: 'DESC' },
        });
    }
}
