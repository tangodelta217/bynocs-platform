/**
 * BYNOCS Clone - Reports Controller
 */

import {
    Controller,
    Get,
    Param,
    Res,
    Header,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiProduces } from '@nestjs/swagger';
import { Response } from 'express';
import { ReportsService, PatientReport } from './reports.service';
import { OrgId } from '../auth/decorators';

@ApiTags('Reports')
@Controller('reports')
export class ReportsController {
    constructor(private readonly reportsService: ReportsService) { }

    @Get('patients/:patientId')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get comprehensive patient report (JSON)' })
    async getPatientReport(
        @OrgId() orgId: string,
        @Param('patientId') patientId: string,
    ): Promise<PatientReport> {
        const org = orgId || '1';
        return this.reportsService.getPatientReport(org, patientId);
    }

    @Get('patients/:patientId/pdf')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Download patient report as PDF' })
    @ApiProduces('application/pdf')
    @Header('Content-Type', 'application/pdf')
    async getPatientReportPdf(
        @OrgId() orgId: string,
        @Param('patientId') patientId: string,
        @Res() res: Response,
    ): Promise<void> {
        const org = orgId || '1';
        const report = await this.reportsService.getPatientReport(org, patientId);

        // Generate HTML for PDF
        const html = this.generateReportHtml(report);

        // For now, return HTML that can be printed/saved as PDF
        // In production, use puppeteer or pdfkit for proper PDF generation
        res.setHeader('Content-Type', 'text/html');
        res.setHeader('Content-Disposition', `inline; filename="report-${patientId}.html"`);
        res.send(html);
    }

    /**
     * Generate HTML report (can be printed to PDF from browser)
     */
    private generateReportHtml(report: PatientReport): string {
        const statusColors = {
            normal: '#22c55e',
            borderline: '#f59e0b',
            abnormal: '#ef4444',
            needs_attention: '#f59e0b',
            requires_intervention: '#ef4444',
        };

        return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Clinical Report - ${report.patient.name}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Segoe UI', Arial, sans-serif; 
      line-height: 1.6; 
      color: #1f2937;
      padding: 40px;
      max-width: 800px;
      margin: 0 auto;
    }
    .header { 
      border-bottom: 3px solid #2563eb; 
      padding-bottom: 20px; 
      margin-bottom: 30px;
    }
    .header h1 { color: #2563eb; font-size: 28px; }
    .header p { color: #6b7280; margin-top: 5px; }
    
    .section { margin-bottom: 30px; }
    .section h2 { 
      color: #1f2937; 
      font-size: 18px;
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 10px;
      margin-bottom: 15px;
    }
    
    .patient-info { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .patient-info p { font-size: 14px; }
    .patient-info strong { color: #4b5563; }
    
    .summary-box {
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 20px;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
    }
    .summary-item { text-align: center; }
    .summary-item .value { font-size: 24px; font-weight: bold; color: #2563eb; }
    .summary-item .label { font-size: 12px; color: #6b7280; }
    
    .status-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
    }
    .status-normal { background: #dcfce7; color: #166534; }
    .status-borderline { background: #fef3c7; color: #92400e; }
    .status-abnormal { background: #fee2e2; color: #991b1b; }
    .status-needs_attention { background: #fef3c7; color: #92400e; }
    .status-requires_intervention { background: #fee2e2; color: #991b1b; }
    
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #e5e7eb; }
    th { background: #f9fafb; font-weight: 600; color: #4b5563; }
    
    .recommendations {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 8px;
      padding: 15px;
    }
    .recommendations li { margin-left: 20px; margin-bottom: 8px; }
    
    .footer { 
      margin-top: 40px; 
      padding-top: 20px; 
      border-top: 1px solid #e5e7eb;
      font-size: 12px;
      color: #9ca3af;
      text-align: center;
    }
    
    @media print {
      body { padding: 20px; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>🔬 BYNOCS Clinical Report</h1>
    <p>Generated: ${new Date(report.generatedAt).toLocaleString()}</p>
  </div>
  
  <div class="section">
    <h2>Patient Information</h2>
    <div class="patient-info">
      <p><strong>Name:</strong> ${report.patient.name}</p>
      <p><strong>Email:</strong> ${report.patient.email}</p>
      <p><strong>Date of Birth:</strong> ${report.patient.dateOfBirth || 'N/A'}</p>
      <p><strong>Gender:</strong> ${report.patient.gender || 'N/A'}</p>
    </div>
  </div>
  
  <div class="section">
    <h2>Summary</h2>
    <div class="summary-box">
      <div class="summary-item">
        <div class="value">${report.summary.totalDiagnostics}</div>
        <div class="label">Diagnostic Tests</div>
      </div>
      <div class="summary-item">
        <div class="value">${report.summary.totalTherapySessions}</div>
        <div class="label">Therapy Sessions</div>
      </div>
      <div class="summary-item">
        <div class="value">${report.summary.lastVisit ? new Date(report.summary.lastVisit).toLocaleDateString() : 'N/A'}</div>
        <div class="label">Last Visit</div>
      </div>
      <div class="summary-item">
        <span class="status-badge status-${report.summary.overallStatus}">
          ${report.summary.overallStatus.replace('_', ' ')}
        </span>
        <div class="label" style="margin-top: 5px">Overall Status</div>
      </div>
    </div>
  </div>
  
  ${report.questionnaires.length > 0 ? `
  <div class="section">
    <h2>Symptom Questionnaires</h2>
    <table>
      <thead>
        <tr>
          <th>Date</th>
          <th>Type</th>
          <th>Score</th>
          <th>Interpretation</th>
        </tr>
      </thead>
      <tbody>
        ${report.questionnaires.map(q => `
          <tr>
            <td>${new Date(q.completedAt).toLocaleDateString()}</td>
            <td>${q.questionnaireId}</td>
            <td>${q.normalizedScore}%</td>
            <td><span class="status-badge status-${q.interpretation === 'normal' ? 'normal' : q.interpretation === 'severe' ? 'abnormal' : 'borderline'}">${q.interpretation}</span></td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>
  ` : ''}
  
  ${report.diagnostics.length > 0 ? `
  <div class="section">
    <h2>Diagnostic Results</h2>
    ${report.diagnostics.map(d => `
      <h3 style="margin: 15px 0 10px; font-size: 16px;">${d.activityName}</h3>
      <p style="color: #6b7280; font-size: 12px; margin-bottom: 10px;">
        Completed: ${new Date(d.completedAt).toLocaleString()} | 
        Status: <span class="status-badge status-${d.overallStatus}">${d.overallStatus}</span>
      </p>
      <table>
        <thead>
          <tr>
            <th>Metric</th>
            <th>Value</th>
            <th>Reference</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${d.metrics.map(m => `
            <tr>
              <td>${m.name}</td>
              <td><strong>${m.value}</strong> ${m.unit}</td>
              <td>${m.referenceRange}</td>
              <td><span class="status-badge status-${m.status}">${m.status}</span></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `).join('')}
  </div>
  ` : ''}
  
  <div class="section">
    <h2>Recommendations</h2>
    <div class="recommendations">
      <ul>
        ${report.recommendations.map(r => `<li>${r}</li>`).join('')}
      </ul>
    </div>
  </div>
  
  <div class="footer">
    <p>This report is generated by BYNOCS Vision Platform</p>
    <p>Patient ID: ${report.patient.id}</p>
    <p class="no-print" style="margin-top: 20px;">
      <button onclick="window.print()" style="padding: 10px 20px; cursor: pointer;">
        🖨️ Print / Save as PDF
      </button>
    </p>
  </div>
</body>
</html>
    `.trim();
    }
}
