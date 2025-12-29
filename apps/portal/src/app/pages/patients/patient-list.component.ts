import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';

interface Patient {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    status: string;
    lastDiagnostic: string;
    lastTherapy: string;
}

@Component({
    selector: 'app-patient-list',
    standalone: true,
    imports: [
        CommonModule,
        RouterLink,
        MatTableModule,
        MatButtonModule,
        MatIconModule,
        MatInputModule,
        MatFormFieldModule,
        MatCardModule,
    ],
    template: `
    <div class="page-header">
      <h1>Patients</h1>
      <button mat-raised-button color="primary">
        <mat-icon>add</mat-icon>
        Add Patient
      </button>
    </div>
    
    <mat-card class="search-card">
      <mat-form-field appearance="outline" class="search-field">
        <mat-label>Search patients</mat-label>
        <input matInput placeholder="Name, email or ID..." />
        <mat-icon matSuffix>search</mat-icon>
      </mat-form-field>
    </mat-card>
    
    <mat-card class="table-card">
      <table mat-table [dataSource]="patients" class="patient-table">
        <!-- Name Column -->
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Name</th>
          <td mat-cell *matCellDef="let patient">
            {{ patient.firstName }} {{ patient.lastName }}
          </td>
        </ng-container>
        
        <!-- Email Column -->
        <ng-container matColumnDef="email">
          <th mat-header-cell *matHeaderCellDef>Email</th>
          <td mat-cell *matCellDef="let patient">{{ patient.email }}</td>
        </ng-container>
        
        <!-- Status Column -->
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let patient">
            <span class="status-badge" [class]="patient.status">
              {{ patient.status }}
            </span>
          </td>
        </ng-container>
        
        <!-- Last Diagnostic Column -->
        <ng-container matColumnDef="lastDiagnostic">
          <th mat-header-cell *matHeaderCellDef>Last Diagnostic</th>
          <td mat-cell *matCellDef="let patient">{{ patient.lastDiagnostic }}</td>
        </ng-container>
        
        <!-- Last Therapy Column -->
        <ng-container matColumnDef="lastTherapy">
          <th mat-header-cell *matHeaderCellDef>Last Therapy</th>
          <td mat-cell *matCellDef="let patient">{{ patient.lastTherapy }}</td>
        </ng-container>
        
        <!-- Actions Column -->
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef></th>
          <td mat-cell *matCellDef="let patient">
            <a mat-icon-button [routerLink]="['/patients', patient.id]">
              <mat-icon>visibility</mat-icon>
            </a>
            <button mat-icon-button>
              <mat-icon>edit</mat-icon>
            </button>
          </td>
        </ng-container>
        
        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>
    </mat-card>
  `,
    styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }
    
    .page-header h1 {
      font-size: 1.75rem;
      font-weight: 600;
      color: #1a202c;
    }
    
    .search-card {
      margin-bottom: 1rem;
      padding: 1rem;
    }
    
    .search-field {
      width: 100%;
      max-width: 400px;
    }
    
    .table-card {
      padding: 0;
    }
    
    .patient-table {
      width: 100%;
    }
    
    .status-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: capitalize;
    }
    
    .status-badge.active {
      background: #c6f6d5;
      color: #22543d;
    }
    
    .status-badge.inactive {
      background: #e2e8f0;
      color: #4a5568;
    }
  `]
})
export class PatientListComponent {
    displayedColumns = ['name', 'email', 'status', 'lastDiagnostic', 'lastTherapy', 'actions'];

    // Mock data
    patients: Patient[] = [
        {
            id: '1',
            firstName: 'John',
            lastName: 'Smith',
            email: 'john.smith@example.com',
            status: 'active',
            lastDiagnostic: '2024-01-15',
            lastTherapy: '2024-01-20',
        },
        {
            id: '2',
            firstName: 'Maria',
            lastName: 'Garcia',
            email: 'maria.garcia@example.com',
            status: 'active',
            lastDiagnostic: '2024-01-10',
            lastTherapy: '2024-01-18',
        },
        {
            id: '3',
            firstName: 'James',
            lastName: 'Wilson',
            email: 'james.wilson@example.com',
            status: 'inactive',
            lastDiagnostic: '2023-12-01',
            lastTherapy: '-',
        },
    ];
}
