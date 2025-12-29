/**
 * BYNOCS Clone - Patient Detail Component (Treatment/:id)
 * Tabbed view: Information, Clinical Findings, Diagnostics, Therapy, Reports
 */

import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, switchMap } from 'rxjs';

import { PatientService } from '../../../core/services/patient.service';
import type { PatientResponse } from '@bynocs/contracts';

@Component({
    selector: 'app-patient-detail',
    template: `
    <div class="page-container" *ngIf="patient$ | async as patient">
      <!-- Patient Header -->
      <div class="patient-header">
        <div class="patient-info">
          <button mat-icon-button (click)="goBack()">
            <mat-icon>arrow_back</mat-icon>
          </button>
          <div class="patient-avatar">
            <mat-icon>person</mat-icon>
          </div>
          <div class="patient-details">
            <h1>{{ patient.firstName }} {{ patient.lastName }}</h1>
            <div class="patient-meta">
              <span>{{ patient.dateOfBirth | date:'mediumDate' }}</span>
              <span class="separator">•</span>
              <span>{{ 'portal.patients.gender' + (patient.gender | titlecase) | transloco }}</span>
              <span class="separator">•</span>
              <span class="status-badge" [class.active]="patient.status === 'active'">
                {{ 'portal.patients.status' + (patient.status | titlecase) | transloco }}
              </span>
            </div>
          </div>
        </div>
        <div class="patient-actions">
          <button mat-stroked-button (click)="editPatient()">
            <mat-icon>edit</mat-icon>
            {{ 'portal.common.edit' | transloco }}
          </button>
        </div>
      </div>
      
      <!-- Tab Navigation -->
      <mat-tab-group 
        [(selectedIndex)]="selectedTabIndex"
        (selectedTabChange)="onTabChange($event)"
        class="patient-tabs"
      >
        <!-- Information Tab -->
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>info</mat-icon>
            <span>{{ 'portal.patients.tabs.information' | transloco }}</span>
          </ng-template>
          <ng-template matTabContent>
            <app-patient-information [patient]="patient"></app-patient-information>
          </ng-template>
        </mat-tab>
        
        <!-- Clinical Findings Tab -->
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>medical_information</mat-icon>
            <span>{{ 'portal.patients.tabs.clinicalFindings' | transloco }}</span>
          </ng-template>
          <ng-template matTabContent>
            <app-clinical-findings [patientId]="patientId"></app-clinical-findings>
          </ng-template>
        </mat-tab>
        
        <!-- Diagnostics Tab -->
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>biotech</mat-icon>
            <span>{{ 'portal.diagnostics.title' | transloco }}</span>
          </ng-template>
          <ng-template matTabContent>
            <app-diagnostics-panel [patientId]="patientId"></app-diagnostics-panel>
          </ng-template>
        </mat-tab>
        
        <!-- Therapy Tab -->
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>videogame_asset</mat-icon>
            <span>{{ 'portal.therapy.title' | transloco }}</span>
          </ng-template>
          <ng-template matTabContent>
            <app-therapy-panel [patientId]="patientId"></app-therapy-panel>
          </ng-template>
        </mat-tab>
        
        <!-- Reports Tab -->
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon>assessment</mat-icon>
            <span>{{ 'portal.reports.title' | transloco }}</span>
          </ng-template>
          <ng-template matTabContent>
            <app-reports-panel [patientId]="patientId"></app-reports-panel>
          </ng-template>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
    styles: [`
    .page-container {
      max-width: 1400px;
      margin: 0 auto;
    }
    
    .patient-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      padding: 24px;
      background: var(--surface-primary);
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }
    
    .patient-info {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    
    .patient-avatar {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: var(--primary-light);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .patient-avatar mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: var(--primary-color);
    }
    
    .patient-details h1 {
      margin: 0 0 4px 0;
      font-size: 24px;
      font-weight: 500;
    }
    
    .patient-meta {
      color: var(--text-secondary);
      font-size: 14px;
    }
    
    .separator {
      margin: 0 8px;
    }
    
    .status-badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 12px;
      background: var(--bg-tertiary);
      color: var(--text-secondary);
    }
    
    .status-badge.active {
      background: var(--success-light);
      color: var(--success-color);
    }
    
    .patient-tabs {
      background: var(--surface-primary);
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }
    
    ::ng-deep .mat-mdc-tab-labels {
      padding: 0 16px;
    }
    
    ::ng-deep .mat-mdc-tab {
      min-width: 160px;
    }
    
    ::ng-deep .mat-mdc-tab .mat-icon {
      margin-right: 8px;
    }
  `],
})
export class PatientDetailComponent implements OnInit {
    patient$!: Observable<PatientResponse>;
    patientId!: string;
    selectedTabIndex = 0;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private patientService: PatientService,
    ) { }

    ngOnInit() {
        this.patient$ = this.route.params.pipe(
            switchMap(params => {
                this.patientId = params['id'];
                return this.patientService.getPatient(this.patientId);
            }),
        );

        // Set tab from query param
        this.route.queryParams.subscribe(params => {
            const tab = params['tab'];
            if (tab) {
                const tabMap: Record<string, number> = {
                    information: 0,
                    clinical: 1,
                    diagnostics: 2,
                    therapy: 3,
                    reports: 4,
                };
                this.selectedTabIndex = tabMap[tab] || 0;
            }
        });
    }

    goBack() {
        this.router.navigate(['/Patient/ViewAllPatients']);
    }

    editPatient() {
        this.router.navigate(['/Patient/Edit', this.patientId]);
    }

    onTabChange(event: any) {
        const tabNames = ['information', 'clinical', 'diagnostics', 'therapy', 'reports'];
        this.router.navigate([], {
            relativeTo: this.route,
            queryParams: { tab: tabNames[event.index] },
            queryParamsHandling: 'merge',
        });
    }
}
