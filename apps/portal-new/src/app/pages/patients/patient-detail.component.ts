/**
 * BYNOCS Portal - Patient Detail Component
 */

import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';

import { ApiService } from '../../services/api.service';
import { Patient, Session, PatientReport, AVAILABLE_ACTIVITIES, Activity } from '../../models';
import { CalibrationEditorComponent } from '../../components/calibration-editor.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatTableModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatSelectModule,
    MatFormFieldModule,
    CalibrationEditorComponent,
    TranslateModule,
  ],
  template: `
    <div class="patient-detail-container">
      @if (loading) {
        <div class="loading">
          <mat-spinner diameter="40"></mat-spinner>
        </div>
      } @else if (patient) {
        <!-- Header -->
        <div class="header">
          <div class="patient-info">
            <button mat-icon-button routerLink="/patients">
              <mat-icon>arrow_back</mat-icon>
            </button>
            <div>
              <h1>{{ patient.firstName }} {{ patient.lastName }}</h1>
              <p class="email">{{ patient.email }}</p>
            </div>
          </div>
          <div class="actions">
            <button mat-raised-button color="primary" (click)="showActivitySelector = true">
              <mat-icon>play_circle</mat-icon>
              {{ 'portal.patient.startDiagnostic' | translate }}
            </button>
            <a mat-button [href]="reportPdfUrl" target="_blank">
              <mat-icon>picture_as_pdf</mat-icon>
              {{ 'portal.patient.downloadReport' | translate }}
            </a>
          </div>
        </div>

        <!-- Activity Selector -->
        @if (showActivitySelector) {
          <mat-card class="activity-selector">
            <mat-card-content>
              <h3>{{ 'portal.patient.selectActivity' | translate }}</h3>
              <div class="activity-grid">
                @for (activity of activities; track activity.id) {
                  <button mat-raised-button
                          [color]="activity.type === 'diagnostic' ? 'primary' : 'accent'"
                          (click)="startActivity(activity)">
                    <mat-icon>{{ activity.type === 'diagnostic' ? 'biotech' : 'games' }}</mat-icon>
                    {{ activity.name }}
                  </button>
                }
              </div>
              <button mat-button (click)="showActivitySelector = false">{{ 'portal.common.cancel' | translate }}</button>
            </mat-card-content>
          </mat-card>
        }

        <!-- Tabs -->
        <mat-tab-group>
          <!-- Sessions Tab -->
          <mat-tab [label]="'portal.patient.tabs.sessions' | translate">
            <div class="tab-content">
              @if (sessions.length === 0) {
                <div class="empty-state">
                  <mat-icon>event_note</mat-icon>
                  <p>{{ 'portal.patient.noSessions' | translate }}</p>
                </div>
              } @else {
                <table mat-table [dataSource]="sessions" class="sessions-table">
                  <ng-container matColumnDef="activity">
                    <th mat-header-cell *matHeaderCellDef>{{ 'portal.sessions.activity' | translate }}</th>
                    <td mat-cell *matCellDef="let session">{{ session.activityId }}</td>
                  </ng-container>

                  <ng-container matColumnDef="type">
                    <th mat-header-cell *matHeaderCellDef>{{ 'portal.sessions.type' | translate }}</th>
                    <td mat-cell *matCellDef="let session">
                      <mat-chip [class]="session.type">{{ session.type }}</mat-chip>
                    </td>
                  </ng-container>

                  <ng-container matColumnDef="status">
                    <th mat-header-cell *matHeaderCellDef>{{ 'portal.sessions.status' | translate }}</th>
                    <td mat-cell *matCellDef="let session">
                      <mat-chip [class]="'status-' + session.status">{{ session.status }}</mat-chip>
                    </td>
                  </ng-container>

                  <ng-container matColumnDef="date">
                    <th mat-header-cell *matHeaderCellDef>{{ 'portal.sessions.date' | translate }}</th>
                    <td mat-cell *matCellDef="let session">
                      {{ session.createdAt | date:'short' }}
                    </td>
                  </ng-container>

                  <ng-container matColumnDef="score">
                    <th mat-header-cell *matHeaderCellDef>{{ 'portal.sessions.score' | translate }}</th>
                    <td mat-cell *matCellDef="let session">
                      @if (session.results && session.results.score !== undefined) {
                        <strong>{{ session.results.score }}</strong>
                      } @else {
                        -
                      }
                    </td>
                  </ng-container>

                  <tr mat-header-row *matHeaderRowDef="sessionColumns"></tr>
                  <tr mat-row *matRowDef="let row; columns: sessionColumns;"></tr>
                </table>
              }
            </div>
          </mat-tab>

          <!-- Report Tab -->
          <mat-tab [label]="'portal.patient.tabs.report' | translate">
            <div class="tab-content">
              @if (report) {
                <!-- Summary -->
                <mat-card class="summary-card">
                  <h3>{{ 'portal.patient.summary' | translate }}</h3>
                  <div class="summary-grid">
                    <div class="summary-item">
                      <span class="value">{{ report.summary.totalDiagnostics }}</span>
                      <span class="label">{{ 'portal.patient.diagnostics' | translate }}</span>
                    </div>
                    <div class="summary-item">
                      <span class="value">{{ report.summary.totalTherapySessions }}</span>
                      <span class="label">{{ 'portal.patient.therapySessions' | translate }}</span>
                    </div>
                    <div class="summary-item">
                      <mat-chip [class]="'status-' + report.summary.overallStatus">
                        {{ report.summary.overallStatus | uppercase }}
                      </mat-chip>
                      <span class="label">{{ 'portal.patient.overallStatus' | translate }}</span>
                    </div>
                  </div>
                </mat-card>

                <!-- Recommendations -->
                @if (report.recommendations.length > 0) {
                  <mat-card class="recommendations-card">
                    <h3>{{ 'portal.patient.recommendations' | translate }}</h3>
                    <ul>
                      @for (rec of report.recommendations; track rec) {
                        <li>{{ rec }}</li>
                      }
                    </ul>
                  </mat-card>
                }
              } @else {
                <div class="empty-state">
                  <mat-icon>assessment</mat-icon>
                  <p>{{ 'portal.patient.loadingReport' | translate }}</p>
                </div>
              }
            </div>
          </mat-tab>

          <!-- Calibration Tab -->
          <mat-tab [label]="'portal.patient.tabs.calibration' | translate">
            <div class="tab-content">
              @if (patient) {
                <app-calibration-editor [patientId]="patient.id"></app-calibration-editor>
              }
            </div>
          </mat-tab>
        </mat-tab-group>
      }
    </div>
  `,
  styles: [`
    .patient-detail-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 48px;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .patient-info {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .patient-info h1 {
      margin: 0;
      font-size: 28px;
    }

    .email {
      color: #666;
      margin: 4px 0 0;
    }

    .actions {
      display: flex;
      gap: 16px;
    }

    .activity-selector {
      margin-bottom: 24px;
    }

    .activity-grid {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      margin: 16px 0;
    }

    .tab-content {
      padding: 24px 0;
    }

    .sessions-table {
      width: 100%;
    }

    .diagnostic { background: #e3f2fd !important; color: #1565c0 !important; }
    .therapy { background: #f3e5f5 !important; color: #7b1fa2 !important; }
    .status-completed { background: #e8f5e9 !important; color: #2e7d32 !important; }
    .status-running { background: #e3f2fd !important; color: #1565c0 !important; }
    .status-created { background: #fff3e0 !important; color: #ef6c00 !important; }
    .status-failed { background: #ffebee !important; color: #c62828 !important; }
    .status-normal { background: #e8f5e9 !important; color: #2e7d32 !important; }
    .status-needs_attention { background: #fff3e0 !important; color: #ef6c00 !important; }
    .status-requires_intervention { background: #ffebee !important; color: #c62828 !important; }

    .summary-card, .recommendations-card {
      margin-bottom: 24px;
      padding: 16px;
    }

    .summary-grid {
      display: flex;
      gap: 48px;
      margin-top: 16px;
    }

    .summary-item {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .summary-item .value {
      font-size: 32px;
      font-weight: bold;
      color: #1976d2;
    }

    .summary-item .label {
      color: #666;
      font-size: 14px;
    }

    .recommendations-card ul {
      margin: 16px 0 0 20px;
      padding: 0;
    }

    .recommendations-card li {
      margin-bottom: 8px;
    }

    .empty-state {
      text-align: center;
      padding: 48px;
      color: #666;
    }

    .empty-state mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #ccc;
    }
  `],
})
export class PatientDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);

  patient: Patient | null = null;
  sessions: Session[] = [];
  report: PatientReport | null = null;
  loading = true;
  showActivitySelector = false;
  activities = AVAILABLE_ACTIVITIES;
  sessionColumns = ['activity', 'type', 'status', 'date', 'score'];

  get reportPdfUrl(): string {
    return this.patient ? this.api.getPatientReportPdfUrl(this.patient.id) : '';
  }

  ngOnInit(): void {
    const patientId = this.route.snapshot.paramMap.get('id');
    if (patientId) {
      this.loadPatient(patientId);
    }
  }

  loadPatient(id: string): void {
    this.loading = true;

    // Load patient
    this.api.getPatient(id).subscribe({
      next: (patient) => {
        this.patient = patient;
        this.loading = false;
        this.loadSessions(id);
        this.loadReport(id);
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  loadSessions(patientId: string): void {
    this.api.getSessions(patientId).subscribe({
      next: (sessions) => {
        this.sessions = sessions;
      },
    });
  }

  loadReport(patientId: string): void {
    this.api.getPatientReport(patientId).subscribe({
      next: (report) => {
        this.report = report;
      },
    });
  }

  startActivity(activity: Activity): void {
    if (!this.patient) return;

    // Create session first
    this.api.createSession({
      patientId: this.patient.id,
      activityId: activity.id,
      type: activity.type,
    }).subscribe({
      next: (session) => {
        // Open activity player with session
        const url = `http://localhost:4300?session=${session.id}&activity=${activity.id}`;
        window.open(url, '_blank');
        this.showActivitySelector = false;

        // Reload sessions after a delay
        setTimeout(() => this.loadSessions(this.patient!.id), 2000);
      },
    });
  }
}
