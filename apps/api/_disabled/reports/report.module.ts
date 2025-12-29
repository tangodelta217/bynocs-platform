/**
 * BYNOCS Clone - Report Module
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { DiagnosticRun } from '../diagnostics/entities/diagnostic-run.entity';
import { DiagnosticTestResult } from '../diagnostics/entities/diagnostic-test-result.entity';
import { TherapySession } from '../therapy/entities/therapy-session.entity';
import { Patient } from '../patients/entities/patient.entity';

import { ReportService } from './report.service';
import { PdfService } from './pdf.service';
import { ReportController } from './report.controller';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            DiagnosticRun,
            DiagnosticTestResult,
            TherapySession,
            Patient,
        ]),
    ],
    controllers: [ReportController],
    providers: [ReportService, PdfService],
    exports: [ReportService, PdfService],
})
export class ReportModule { }
