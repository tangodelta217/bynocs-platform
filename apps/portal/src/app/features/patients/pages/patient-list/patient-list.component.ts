/**
 * BYNOCS Clone - Patient List Component (ViewAllPatients)
 * Table with filters, actions, and last diagnostic/therapy date
 */

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

import { PatientService } from '../../../core/services/patient.service';
import { Patient, PatientStatus } from '@bynocs/contracts';

interface PatientListItem extends Patient {
    lastDiagnosticAt?: string;
    lastTherapyAt?: string;
}

@Component({
    selector: 'app-patient-list',
    template: `
    <div class="page-container">
      <!-- Page Header -->
      <div class="page-header">
        <h1>{{ 'portal.patients.viewAll' | transloco }}</h1>
        <button mat-raised-button color="primary" (click)="createPatient()">
          <mat-icon>person_add</mat-icon>
          {{ 'portal.patients.create' | transloco }}
        </button>
      </div>
      
      <!-- Filters -->
      <mat-card class="filters-card">
        <div class="filters-row">
          <mat-form-field appearance="outline" class="search-field">
            <mat-label>{{ 'portal.common.search' | transloco }}</mat-label>
            <input matInput [(ngModel)]="searchQuery" (keyup.enter)="loadPatients()">
            <mat-icon matSuffix>search</mat-icon>
          </mat-form-field>
          
          <mat-form-field appearance="outline">
            <mat-label>{{ 'portal.patients.status' | transloco }}</mat-label>
            <mat-select [(ngModel)]="statusFilter" (selectionChange)="loadPatients()">
              <mat-option value="">{{ 'portal.common.all' | transloco }}</mat-option>
              <mat-option value="active">{{ 'portal.patients.statusActive' | transloco }}</mat-option>
              <mat-option value="inactive">{{ 'portal.patients.statusInactive' | transloco }}</mat-option>
            </mat-select>
          </mat-form-field>
          
          <button mat-stroked-button (click)="resetFilters()">
            <mat-icon>refresh</mat-icon>
            {{ 'portal.common.reset' | transloco }}
          </button>
        </div>
      </mat-card>
      
      <!-- Patient Table -->
      <mat-card class="table-card">
        <table mat-table [dataSource]="patients$ | async" class="patient-table">
          <!-- Name Column -->
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>{{ 'portal.patients.name' | transloco }}</th>
            <td mat-cell *matCellDef="let patient">
              {{ patient.firstName }} {{ patient.lastName }}
            </td>
          </ng-container>
          
          <!-- DOB Column -->
          <ng-container matColumnDef="dateOfBirth">
            <th mat-header-cell *matHeaderCellDef>{{ 'portal.patients.dob' | transloco }}</th>
            <td mat-cell *matCellDef="let patient">
              {{ patient.dateOfBirth | date:'mediumDate' }}
            </td>
          </ng-container>
          
          <!-- Gender Column -->
          <ng-container matColumnDef="gender">
            <th mat-header-cell *matHeaderCellDef>{{ 'portal.patients.gender' | transloco }}</th>
            <td mat-cell *matCellDef="let patient">
              {{ 'portal.patients.gender' + (patient.gender | titlecase) | transloco }}
            </td>
          </ng-container>
          
          <!-- Email Column -->
          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef>{{ 'portal.patients.email' | transloco }}</th>
            <td mat-cell *matCellDef="let patient">{{ patient.email || '-' }}</td>
          </ng-container>
          
          <!-- Last Diagnostic Column -->
          <ng-container matColumnDef="lastDiagnostic">
            <th mat-header-cell *matHeaderCellDef>{{ 'portal.patients.lastDiagnostic' | transloco }}</th>
            <td mat-cell *matCellDef="let patient">
              {{ patient.lastDiagnosticAt ? (patient.lastDiagnosticAt | date:'shortDate') : '-' }}
            </td>
          </ng-container>
          
          <!-- Last Therapy Column -->
          <ng-container matColumnDef="lastTherapy">
            <th mat-header-cell *matHeaderCellDef>{{ 'portal.patients.lastTherapy' | transloco }}</th>
            <td mat-cell *matCellDef="let patient">
              {{ patient.lastTherapyAt ? (patient.lastTherapyAt | date:'shortDate') : '-' }}
            </td>
          </ng-container>
          
          <!-- Status Column -->
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>{{ 'portal.patients.status' | transloco }}</th>
            <td mat-cell *matCellDef="let patient">
              <span class="status-badge" [class.active]="patient.status === 'active'">
                {{ 'portal.patients.status' + (patient.status | titlecase) | transloco }}
              </span>
            </td>
          </ng-container>
          
          <!-- Actions Column -->
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>{{ 'portal.common.actions' | transloco }}</th>
            <td mat-cell *matCellDef="let patient">
              <button mat-icon-button color="primary" (click)="viewPatient(patient.id)" matTooltip="View">
                <mat-icon>visibility</mat-icon>
              </button>
              <button mat-icon-button (click)="editPatient(patient.id)" matTooltip="Edit">
                <mat-icon>edit</mat-icon>
              </button>
            </td>
          </ng-container>
          
          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;" 
              (click)="viewPatient(row.id)"
              class="clickable-row"></tr>
        </table>
        
        <!-- Pagination -->
        <mat-paginator 
          [length]="totalPatients"
          [pageSize]="pageSize"
          [pageSizeOptions]="[10, 25, 50]"
          (page)="onPageChange($event)">
        </mat-paginator>
      </mat-card>
    </div>
  `,
    styles: [`
    .page-container {
      max-width: 1400px;
      margin: 0 auto;
    }
    
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }
    
    .page-header h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 500;
    }
    
    .filters-card {
      margin-bottom: 24px;
      padding: 16px 24px;
    }
    
    .filters-row {
      display: flex;
      gap: 16px;
      align-items: center;
      flex-wrap: wrap;
    }
    
    .search-field {
      min-width: 300px;
    }
    
    .table-card {
      padding: 0;
    }
    
    .patient-table {
      width: 100%;
    }
    
    .clickable-row {
      cursor: pointer;
    }
    
    .clickable-row:hover {
      background-color: var(--hover-bg);
    }
    
    .status-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 500;
      background: var(--bg-tertiary);
      color: var(--text-secondary);
    }
    
    .status-badge.active {
      background: var(--success-light);
      color: var(--success-color);
    }
  `],
})
export class PatientListComponent implements OnInit {
    patients$!: Observable<PatientListItem[]>;
    displayedColumns = ['name', 'dateOfBirth', 'gender', 'email', 'lastDiagnostic', 'lastTherapy', 'status', 'actions'];

    searchQuery = '';
    statusFilter: PatientStatus | '' = '';
    totalPatients = 0;
    pageSize = 20;
    currentPage = 1;

    constructor(
        private patientService: PatientService,
        private router: Router,
    ) { }

    ngOnInit() {
        this.loadPatients();
    }

    loadPatients() {
        this.patients$ = this.patientService.getPatients({
            search: this.searchQuery || undefined,
            status: this.statusFilter || undefined,
            page: this.currentPage,
            limit: this.pageSize,
        });
    }

    resetFilters() {
        this.searchQuery = '';
        this.statusFilter = '';
        this.currentPage = 1;
        this.loadPatients();
    }

    viewPatient(id: string) {
        this.router.navigate(['/Patient/Treatment', id]);
    }

    editPatient(id: string) {
        this.router.navigate(['/Patient/Edit', id]);
    }

    createPatient() {
        this.router.navigate(['/Patient/Create']);
    }

    onPageChange(event: any) {
        this.currentPage = event.pageIndex + 1;
        this.pageSize = event.pageSize;
        this.loadPatients();
    }
}
