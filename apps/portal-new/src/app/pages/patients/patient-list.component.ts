/**
 * BYNOCS Portal - Patient List Component
 * With i18n support
 */

import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { TranslateModule } from '@ngx-translate/core';

import { ApiService } from '../../services/api.service';
import { Patient } from '../../models';
import { LanguageSelectorComponent } from '../../components/language-selector/language-selector.component';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    TranslateModule,
    LanguageSelectorComponent,
  ],
  template: `
    <div class="patient-list-container">
      <div class="header">
        <h1>{{ 'portal.patients.title' | translate }}</h1>
        <div class="header-actions">
          <app-language-selector></app-language-selector>
          <button mat-raised-button color="primary" routerLink="/patients/new">
            <mat-icon>add</mat-icon>
            {{ 'portal.patients.create' | translate }}
          </button>
        </div>
      </div>

      @if (loading) {
        <div class="loading">
          <mat-spinner diameter="40"></mat-spinner>
        </div>
      } @else if (error) {
        <mat-card class="error-card">
          <p>{{ 'portal.common.error' | translate }}: {{ error }}</p>
          <button mat-button color="primary" (click)="loadPatients()">{{ 'portal.common.retry' | translate }}</button>
        </mat-card>
      } @else {
        <mat-card>
          <table mat-table [dataSource]="patients" class="patient-table">
            <!-- Name Column -->
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>{{ 'portal.patients.table.name' | translate }}</th>
              <td mat-cell *matCellDef="let patient">
                <a [routerLink]="['/patients', patient.id]" class="patient-link">
                  {{ patient.firstName }} {{ patient.lastName }}
                </a>
              </td>
            </ng-container>

            <!-- Email Column -->
            <ng-container matColumnDef="email">
              <th mat-header-cell *matHeaderCellDef>{{ 'portal.patient.info.email' | translate }}</th>
              <td mat-cell *matCellDef="let patient">{{ patient.email }}</td>
            </ng-container>

            <!-- Status Column -->
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>{{ 'portal.patients.table.status' | translate }}</th>
              <td mat-cell *matCellDef="let patient">
                <mat-chip [class]="patient.isActive ? 'active' : 'inactive'">
                  {{ patient.isActive ? ('portal.patient.info.status.active' | translate) : ('portal.patient.info.status.inactive' | translate) }}
                </mat-chip>
              </td>
            </ng-container>

            <!-- Actions Column -->
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>{{ 'portal.patients.table.actions' | translate }}</th>
              <td mat-cell *matCellDef="let patient">
                <button mat-icon-button color="primary" [routerLink]="['/patients', patient.id]"
                        matTooltip="View Patient">
                  <mat-icon>visibility</mat-icon>
                </button>
                <button mat-icon-button color="accent" (click)="startDiagnostic(patient)"
                        matTooltip="Start Diagnostic">
                  <mat-icon>play_circle</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>

          @if (patients.length === 0) {
            <div class="empty-state">
              <mat-icon>people_outline</mat-icon>
              <p>No patients found</p>
              <button mat-raised-button color="primary" routerLink="/patients/new">
                Add your first patient
              </button>
            </div>
          }
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .patient-list-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 500;
    }

    .header-actions {
      display: flex;
      gap: 16px;
      align-items: center;
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 48px;
    }

    .patient-table {
      width: 100%;
    }

    .patient-link {
      color: #1976d2;
      text-decoration: none;
      font-weight: 500;
    }

    .patient-link:hover {
      text-decoration: underline;
    }

    .active {
      background-color: #e8f5e9 !important;
      color: #2e7d32 !important;
    }

    .inactive {
      background-color: #ffebee !important;
      color: #c62828 !important;
    }

    .empty-state {
      text-align: center;
      padding: 48px;
      color: #666;
    }

    .empty-state mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #ccc;
    }

    .error-card {
      padding: 24px;
      text-align: center;
      color: #c62828;
    }
  `],
})
export class PatientListComponent implements OnInit {
  private api = inject(ApiService);

  patients: Patient[] = [];
  loading = true;
  error: string | null = null;
  displayedColumns = ['name', 'email', 'status', 'actions'];

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.loading = true;
    this.error = null;

    this.api.getPatients().subscribe({
      next: (patients) => {
        this.patients = patients;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.message || 'Failed to load patients';
        this.loading = false;
      },
    });
  }

  startDiagnostic(patient: Patient): void {
    // Open activity player with patient context
    const url = `http://localhost:4300?patientId=${patient.id}`;
    window.open(url, '_blank');
  }
}
