/**
 * BYNOCS Clone - Report Controller
 */

import {
    Controller,
    Get,
    Param,
    Res,
    Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiProduces } from '@nestjs/swagger';
import { Response } from 'express';

import { ReportService } from './report.service';
import { PdfService } from './pdf.service';
import { OrgId } from '../auth/decorators';

@ApiTags('Reports')
@ApiBearerAuth()
@Controller('reports')
export class ReportController {
    constructor(
        private readonly reportService: ReportService,
        private readonly pdfService: PdfService,
    ) { }

    @Get('patients/:patientId')
    @ApiOperation({ summary: 'Get report data for a patient' })
    async getReport(
        @Param('patientId') patientId: string,
        @OrgId() orgId: string,
    ) {
        return this.reportService.generateReport(patientId, orgId);
    }

    @Get('patients/:patientId/pdf')
    @ApiOperation({ summary: 'Download patient report as PDF' })
    @ApiProduces('application/pdf')
    async downloadPdf(
        @Param('patientId') patientId: string,
        @OrgId() orgId: string,
        @Res() res: Response,
    ) {
        const reportData = await this.reportService.generateReport(patientId, orgId);
        const pdfBuffer = await this.pdfService.generatePdf(reportData);

        const filename = `BYNOCS_Report_${reportData.patient.lastName}_${reportData.patient.firstName}_${this.formatDateForFilename(reportData.generatedAt)}.pdf`;

        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${filename}"`,
            'Content-Length': pdfBuffer.length,
        });

        res.send(pdfBuffer);
    }

    private formatDateForFilename(date: string): string {
        return new Date(date).toISOString().split('T')[0];
    }
}
