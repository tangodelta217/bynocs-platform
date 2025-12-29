/**
 * BYNOCS Clone - PDF Generation Service
 * Generates PDF reports from HTML templates
 */

import { Injectable } from '@nestjs/common';
import * as puppeteer from 'puppeteer';
import * as path from 'path';
import * as fs from 'fs/promises';

import { ReportData } from './report.service';

@Injectable()
export class PdfService {
    private browser: puppeteer.Browser | null = null;

    async generatePdf(reportData: ReportData): Promise<Buffer> {
        const html = this.renderHtml(reportData);
        const browser = await this.getBrowser();
        const page = await browser.newPage();

        try {
            await page.setContent(html, { waitUntil: 'networkidle0' });

            const pdf = await page.pdf({
                format: 'A4',
                margin: {
                    top: '20mm',
                    bottom: '20mm',
                    left: '15mm',
                    right: '15mm',
                },
                printBackground: true,
                displayHeaderFooter: true,
                headerTemplate: this.getHeaderTemplate(reportData),
                footerTemplate: this.getFooterTemplate(),
            });

            return Buffer.from(pdf);
        } finally {
            await page.close();
        }
    }

    private async getBrowser(): Promise<puppeteer.Browser> {
        if (!this.browser) {
            this.browser = await puppeteer.launch({
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox'],
            });
        }
        return this.browser;
    }

    private renderHtml(data: ReportData): string {
        return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>BYNOCS Report - ${data.patient.firstName} ${data.patient.lastName}</title>
  <style>
    ${this.getStyles()}
  </style>
</head>
<body>
  <div class="report">
    <!-- Patient Information -->
    <section class="patient-info">
      <h2>Patient Information</h2>
      <table class="info-table">
        <tr>
          <td><strong>Name:</strong></td>
          <td>${data.patient.firstName} ${data.patient.lastName}</td>
          <td><strong>Date of Birth:</strong></td>
          <td>${this.formatDate(data.patient.dateOfBirth)}</td>
        </tr>
        <tr>
          <td><strong>Gender:</strong></td>
          <td>${data.patient.gender}</td>
          <td><strong>Report Date:</strong></td>
          <td>${this.formatDate(data.generatedAt)}</td>
        </tr>
      </table>
    </section>

    <!-- Summary -->
    <section class="summary">
      <h2>Summary</h2>
      <div class="status-badge ${data.summary.overallStatus}">
        ${this.formatStatus(data.summary.overallStatus)}
      </div>
      
      ${data.summary.keyFindings.length > 0 ? `
      <h3>Key Findings</h3>
      <ul class="findings-list">
        ${data.summary.keyFindings.map(f => `<li>${f}</li>`).join('')}
      </ul>
      ` : ''}
      
      ${data.summary.recommendations.length > 0 ? `
      <h3>Recommendations</h3>
      <ul class="recommendations-list">
        ${data.summary.recommendations.map(r => `<li>${r}</li>`).join('')}
      </ul>
      ` : ''}
    </section>

    <!-- Diagnostic Results -->
    <section class="diagnostics">
      <h2>Diagnostic Results</h2>
      
      ${data.diagnostics.asthenopiaScore !== undefined ? `
      <div class="asthenopia-score">
        <h3>Asthenopia Score</h3>
        <div class="score-display">${data.diagnostics.asthenopiaScore}/100</div>
        <div class="score-bar">
          <div class="score-fill" style="width: ${data.diagnostics.asthenopiaScore}%"></div>
        </div>
      </div>
      ` : ''}

      <h3>Test Results</h3>
      <table class="results-table">
        <thead>
          <tr>
            <th>Test</th>
            <th>Result</th>
            <th>Reference Range</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${Object.values(data.diagnostics.latestResults).map(r => `
          <tr class="${r.withinNormal === false ? 'abnormal' : ''}">
            <td>${r.activityName}</td>
            <td>${r.status === 'completed' ? r.interpretation : this.formatStatus(r.status)}</td>
            <td>${r.referenceRange || '-'}</td>
            <td>
              <span class="status-indicator ${r.withinNormal === false ? 'abnormal' : r.status === 'completed' ? 'normal' : 'pending'}">
                ${r.withinNormal === false ? '⚠' : r.status === 'completed' ? '✓' : '-'}
              </span>
            </td>
          </tr>
          `).join('')}
        </tbody>
      </table>
    </section>

    <!-- Therapy Progress -->
    ${data.therapy.totalSessions > 0 ? `
    <section class="therapy">
      <h2>Therapy Progress</h2>
      
      <div class="therapy-stats">
        <div class="stat">
          <div class="stat-value">${data.therapy.totalSessions}</div>
          <div class="stat-label">Sessions</div>
        </div>
        <div class="stat">
          <div class="stat-value">${data.therapy.totalMinutes}</div>
          <div class="stat-label">Total Minutes</div>
        </div>
        <div class="stat">
          <div class="stat-value">${data.therapy.progressSummary.levelImprovement > 0 ? '+' : ''}${data.therapy.progressSummary.levelImprovement}</div>
          <div class="stat-label">Level Change</div>
        </div>
      </div>

      <h3>Recent Sessions</h3>
      <table class="sessions-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Game</th>
            <th>Duration</th>
            <th>Level</th>
            <th>Score</th>
          </tr>
        </thead>
        <tbody>
          ${data.therapy.sessions.slice(0, 10).map(s => `
          <tr>
            <td>${this.formatDate(s.date)}</td>
            <td>${s.gameName}</td>
            <td>${s.durationMinutes} min</td>
            <td>${s.startLevel} → ${s.finalLevel}</td>
            <td>${s.score}</td>
          </tr>
          `).join('')}
        </tbody>
      </table>
    </section>
    ` : ''}
  </div>
</body>
</html>
    `;
    }

    private getStyles(): string {
        return `
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }
      
      body {
        font-family: 'Segoe UI', Arial, sans-serif;
        font-size: 11pt;
        line-height: 1.5;
        color: #333;
      }
      
      .report {
        padding: 0;
      }
      
      section {
        margin-bottom: 24px;
        page-break-inside: avoid;
      }
      
      h2 {
        font-size: 16pt;
        color: #1e3a5f;
        border-bottom: 2px solid #1e3a5f;
        padding-bottom: 4px;
        margin-bottom: 12px;
      }
      
      h3 {
        font-size: 12pt;
        color: #2c5282;
        margin: 12px 0 8px;
      }
      
      .info-table {
        width: 100%;
        border-collapse: collapse;
      }
      
      .info-table td {
        padding: 6px 12px;
        border: 1px solid #e2e8f0;
      }
      
      .status-badge {
        display: inline-block;
        padding: 8px 16px;
        border-radius: 6px;
        font-weight: 600;
        margin-bottom: 12px;
      }
      
      .status-badge.normal { background: #c6f6d5; color: #22543d; }
      .status-badge.abnormal { background: #fed7d7; color: #742a2a; }
      .status-badge.mixed { background: #fefcbf; color: #744210; }
      
      .findings-list, .recommendations-list {
        margin-left: 20px;
      }
      
      .findings-list li, .recommendations-list li {
        margin-bottom: 4px;
      }
      
      .asthenopia-score {
        text-align: center;
        margin: 16px 0;
      }
      
      .score-display {
        font-size: 24pt;
        font-weight: 700;
        color: #1e3a5f;
      }
      
      .score-bar {
        height: 12px;
        background: #e2e8f0;
        border-radius: 6px;
        margin-top: 8px;
        max-width: 300px;
        margin-left: auto;
        margin-right: auto;
      }
      
      .score-fill {
        height: 100%;
        background: linear-gradient(to right, #48bb78, #ecc94b, #f56565);
        border-radius: 6px;
      }
      
      .results-table, .sessions-table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 8px;
      }
      
      .results-table th, .results-table td,
      .sessions-table th, .sessions-table td {
        padding: 8px 12px;
        border: 1px solid #e2e8f0;
        text-align: left;
      }
      
      .results-table th, .sessions-table th {
        background: #f7fafc;
        font-weight: 600;
        color: #2d3748;
      }
      
      .results-table tr.abnormal {
        background: #fff5f5;
      }
      
      .status-indicator {
        display: inline-block;
        width: 24px;
        height: 24px;
        line-height: 24px;
        text-align: center;
        border-radius: 50%;
        font-weight: 700;
      }
      
      .status-indicator.normal { background: #c6f6d5; color: #22543d; }
      .status-indicator.abnormal { background: #fed7d7; color: #742a2a; }
      .status-indicator.pending { background: #e2e8f0; color: #718096; }
      
      .therapy-stats {
        display: flex;
        justify-content: space-around;
        margin: 16px 0;
      }
      
      .stat {
        text-align: center;
      }
      
      .stat-value {
        font-size: 24pt;
        font-weight: 700;
        color: #1e3a5f;
      }
      
      .stat-label {
        font-size: 10pt;
        color: #718096;
      }
    `;
    }

    private getHeaderTemplate(data: ReportData): string {
        return `
      <div style="width: 100%; font-size: 10px; padding: 5mm 15mm; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0;">
        <div style="font-weight: 600; color: #1e3a5f;">BYNOCS Clinical Report</div>
        <div style="color: #718096;">${data.patient.firstName} ${data.patient.lastName}</div>
      </div>
    `;
    }

    private getFooterTemplate(): string {
        return `
      <div style="width: 100%; font-size: 9px; padding: 5mm 15mm; display: flex; justify-content: space-between; color: #a0aec0;">
        <div>Generated by BYNOCS Clone</div>
        <div>Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>
      </div>
    `;
    }

    private formatDate(date: string): string {
        return new Date(date).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    }

    private formatStatus(status: string): string {
        const labels: Record<string, string> = {
            normal: 'All Results Normal',
            abnormal: 'Abnormal Results',
            mixed: 'Mixed Results',
            pending: 'Pending',
            skipped: 'Skipped',
        };
        return labels[status] || status;
    }

    async onModuleDestroy() {
        if (this.browser) {
            await this.browser.close();
        }
    }
}
