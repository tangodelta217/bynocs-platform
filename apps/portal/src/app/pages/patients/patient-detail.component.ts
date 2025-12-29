import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';

@Component({
    selector: 'app-patient-detail',
    standalone: true,
    imports: [
        CommonModule,
        RouterLink,
        MatTabsModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatChipsModule,
    ],
    template: `
    <div class="page-header">
      <div class="back-link">
        <a mat-button routerLink="/patients">
          <mat-icon>arrow_back</mat-icon>
          Back to Patients
        </a>
      </div>
      <h1>{{ patient.firstName }} {{ patient.lastName }}</h1>
    </div>
    
    <mat-tab-group>
      <!-- Information Tab -->
      <mat-tab label="Information">
        <div class="tab-content">
          <mat-card>
            <mat-card-header>
              <mat-card-title>Patient Information</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="info-grid">
                <div class="info-item">
                  <label>Full Name</label>
                  <span>{{ patient.firstName }} {{ patient.lastName }}</span>
                </div>
                <div class="info-item">
                  <label>Email</label>
                  <span>{{ patient.email }}</span>
                </div>
                <div class="info-item">
                  <label>Date of Birth</label>
                  <span>{{ patient.dateOfBirth }}</span>
                </div>
                <div class="info-item">
                  <label>Gender</label>
                  <span>{{ patient.gender }}</span>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </mat-tab>
      
      <!-- Diagnostics Tab -->
      <mat-tab label="Diagnostics">
        <div class="tab-content">
          <div class="diagnostic-cards">
            <mat-card class="diagnostic-card">
              <mat-card-header>
                <mat-card-title>BYNOCS Lite</mat-card-title>
                <mat-card-subtitle>4 Tests</mat-card-subtitle>
              </mat-card-header>
              <mat-card-content>
                <div class="test-list">
                  <div class="test-item">
                    <mat-icon>check_circle</mat-icon>
                    <span>Heterophoria/Tropia</span>
                  </div>
                  <div class="test-item">
                    <mat-icon>check_circle</mat-icon>
                    <span>Accommodation Functions</span>
                  </div>
                  <div class="test-item">
                    <mat-icon>check_circle</mat-icon>
                    <span>Fusional Vergence - Divergence</span>
                  </div>
                  <div class="test-item">
                    <mat-icon>check_circle</mat-icon>
                    <span>Fusional Vergence - Convergence</span>
                  </div>
                </div>
              </mat-card-content>
              <mat-card-actions>
                <button mat-raised-button color="primary">
                  Start Diagnostic
                </button>
              </mat-card-actions>
            </mat-card>
            
            <mat-card class="diagnostic-card">
              <mat-card-header>
                <mat-card-title>BYNOCS Comprehensive</mat-card-title>
                <mat-card-subtitle>14 Tests</mat-card-subtitle>
              </mat-card-header>
              <mat-card-content>
                <div class="test-list">
                  <div class="test-item">
                    <mat-icon>radio_button_unchecked</mat-icon>
                    <span>All Lite tests + 10 additional</span>
                  </div>
                </div>
              </mat-card-content>
              <mat-card-actions>
                <button mat-raised-button color="accent">
                  Start Comprehensive
                </button>
              </mat-card-actions>
            </mat-card>
          </div>
        </div>
      </mat-tab>
      
      <!-- Therapy Tab -->
      <mat-tab label="Therapy">
        <div class="tab-content">
          <mat-card>
            <mat-card-header>
              <mat-card-title>Dichoptic Games</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="therapy-games">
                <mat-chip-listbox>
                  <mat-chip-option>Dichoptic Breakout</mat-chip-option>
                  <mat-chip-option>Dichoptic Tetris</mat-chip-option>
                  <mat-chip-option>Vergence Space</mat-chip-option>
                </mat-chip-listbox>
              </div>
            </mat-card-content>
            <mat-card-actions>
              <button mat-raised-button color="primary">
                Start Therapy Session
              </button>
            </mat-card-actions>
          </mat-card>
        </div>
      </mat-tab>
      
      <!-- Reports Tab -->
      <mat-tab label="Reports">
        <div class="tab-content">
          <mat-card>
            <mat-card-header>
              <mat-card-title>Reports</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <p>No reports available yet. Complete a diagnostic to generate a report.</p>
            </mat-card-content>
            <mat-card-actions>
              <button mat-button disabled>
                <mat-icon>download</mat-icon>
                Export PDF
              </button>
            </mat-card-actions>
          </mat-card>
        </div>
      </mat-tab>
    </mat-tab-group>
  `,
    styles: [`
    .page-header {
      margin-bottom: 1.5rem;
    }
    
    .back-link {
      margin-bottom: 0.5rem;
    }
    
    .page-header h1 {
      font-size: 1.75rem;
      font-weight: 600;
    }
    
    .tab-content {
      padding: 1.5rem 0;
    }
    
    .info-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.5rem;
    }
    
    .info-item {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    
    .info-item label {
      font-size: 0.875rem;
      color: #718096;
    }
    
    .info-item span {
      font-size: 1rem;
      font-weight: 500;
    }
    
    .diagnostic-cards {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.5rem;
    }
    
    .test-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      margin-top: 1rem;
    }
    
    .test-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    
    .test-item mat-icon {
      color: #48bb78;
      font-size: 1.25rem;
    }
    
    .therapy-games {
      margin: 1rem 0;
    }
  `]
})
export class PatientDetailComponent {
    patient = {
        id: '1',
        firstName: 'John',
        lastName: 'Smith',
        email: 'john.smith@example.com',
        dateOfBirth: '1985-03-15',
        gender: 'Male',
    };

    constructor(private route: ActivatedRoute) { }
}
