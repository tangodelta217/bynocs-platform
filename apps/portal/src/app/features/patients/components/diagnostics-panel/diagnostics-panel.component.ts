/**
 * BYNOCS Clone - Diagnostics Panel Component
 * Shows questionnaire accordion, BYNOCS Lite, BYNOCS Comprehensive cards
 */

import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { DiagnosticService } from '../../../../core/services/diagnostic.service';
import { ActivityService } from '../../../../core/services/activity.service';

interface DiagnosticPackageInfo {
    id: 'lite' | 'comprehensive';
    name: string;
    licenseCost: number;
    activityCount: number;
    activities: ActivityInfo[];
}

interface ActivityInfo {
    id: string;
    name: string;
    status: 'pending' | 'completed' | 'skipped';
}

@Component({
    selector: 'app-diagnostics-panel',
    template: `
    <div class="diagnostics-panel">
      <!-- Questionnaire Accordion -->
      <mat-expansion-panel class="questionnaire-panel" [expanded]="showQuestionnaire">
        <mat-expansion-panel-header>
          <mat-panel-title>
            <mat-icon>assignment</mat-icon>
            {{ 'portal.diagnostics.questionnaire.title' | transloco }}
          </mat-panel-title>
          <mat-panel-description *ngIf="questionnaireCompleted">
            <mat-icon class="completed-icon">check_circle</mat-icon>
            {{ 'portal.diagnostics.questionnaire.completed' | transloco }}
          </mat-panel-description>
        </mat-expansion-panel-header>
        
        <div class="questionnaire-content">
          <p>{{ 'portal.diagnostics.questionnaire.description' | transloco }}</p>
          <button 
            mat-raised-button 
            color="primary" 
            (click)="startQuestionnaire()"
            [disabled]="questionnaireCompleted"
          >
            {{ questionnaireCompleted 
               ? ('portal.diagnostics.questionnaire.viewResults' | transloco) 
               : ('portal.diagnostics.questionnaire.start' | transloco) }}
          </button>
        </div>
      </mat-expansion-panel>
      
      <!-- Diagnostic Packages -->
      <div class="packages-grid">
        <!-- BYNOCS Lite -->
        <mat-card class="package-card">
          <mat-card-header>
            <mat-card-title>
              <span class="package-title">{{ 'portal.diagnostics.lite.title' | transloco }}</span>
              <span class="license-badge">
                <mat-icon>confirmation_number</mat-icon>
                1 {{ 'portal.common.license' | transloco }}
              </span>
            </mat-card-title>
            <mat-card-subtitle>{{ 'portal.diagnostics.lite.subtitle' | transloco }}</mat-card-subtitle>
          </mat-card-header>
          
          <mat-card-content>
            <div class="tests-list">
              <div class="test-item" *ngFor="let test of liteTests">
                <mat-icon [class.completed]="test.status === 'completed'">
                  {{ test.status === 'completed' ? 'check_circle' : 'radio_button_unchecked' }}
                </mat-icon>
                <span>{{ test.name }}</span>
              </div>
            </div>
          </mat-card-content>
          
          <mat-card-actions>
            <button 
              mat-raised-button 
              color="primary" 
              (click)="startDiagnostic('lite')"
              [disabled]="liteRunInProgress"
            >
              <mat-icon>play_arrow</mat-icon>
              {{ liteRunInProgress 
                 ? ('portal.diagnostics.continue' | transloco) 
                 : ('portal.diagnostics.start' | transloco) }}
            </button>
          </mat-card-actions>
        </mat-card>
        
        <!-- BYNOCS Comprehensive -->
        <mat-card class="package-card comprehensive">
          <mat-card-header>
            <mat-card-title>
              <span class="package-title">{{ 'portal.diagnostics.comprehensive.title' | transloco }}</span>
              <span class="license-badge premium">
                <mat-icon>confirmation_number</mat-icon>
                2 {{ 'portal.common.licenses' | transloco }}
              </span>
            </mat-card-title>
            <mat-card-subtitle>{{ 'portal.diagnostics.comprehensive.subtitle' | transloco }}</mat-card-subtitle>
          </mat-card-header>
          
          <mat-card-content>
            <div class="tests-list">
              <div class="test-item" *ngFor="let test of comprehensiveTests">
                <mat-icon [class.completed]="test.status === 'completed'">
                  {{ test.status === 'completed' ? 'check_circle' : 'radio_button_unchecked' }}
                </mat-icon>
                <span>{{ test.name }}</span>
                <span class="beta-badge" *ngIf="test.id.includes('aniseikonia') || test.id.includes('eom')">(Beta)</span>
              </div>
            </div>
          </mat-card-content>
          
          <mat-card-actions>
            <button 
              mat-raised-button 
              color="accent" 
              (click)="startDiagnostic('comprehensive')"
              [disabled]="comprehensiveRunInProgress"
            >
              <mat-icon>play_arrow</mat-icon>
              {{ comprehensiveRunInProgress 
                 ? ('portal.diagnostics.continue' | transloco) 
                 : ('portal.diagnostics.start' | transloco) }}
            </button>
          </mat-card-actions>
        </mat-card>
      </div>
    </div>
  `,
    styles: [`
    .diagnostics-panel {
      padding: 24px;
    }
    
    .questionnaire-panel {
      margin-bottom: 24px;
    }
    
    .questionnaire-panel mat-panel-title {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    .completed-icon {
      color: var(--success-color);
    }
    
    .questionnaire-content {
      padding: 16px 0;
    }
    
    .packages-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 24px;
    }
    
    .package-card {
      border: 2px solid var(--border-light);
      border-radius: 12px;
    }
    
    .package-card.comprehensive {
      border-color: var(--accent-color);
    }
    
    .package-title {
      font-size: 18px;
      font-weight: 600;
    }
    
    .license-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 12px;
      margin-left: 12px;
      border-radius: 16px;
      font-size: 12px;
      background: var(--primary-light);
      color: var(--primary-color);
    }
    
    .license-badge.premium {
      background: var(--accent-light);
      color: var(--accent-color);
    }
    
    .license-badge mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }
    
    .tests-list {
      margin-top: 16px;
    }
    
    .test-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 0;
      border-bottom: 1px solid var(--border-light);
    }
    
    .test-item:last-child {
      border-bottom: none;
    }
    
    .test-item mat-icon {
      color: var(--text-tertiary);
    }
    
    .test-item mat-icon.completed {
      color: var(--success-color);
    }
    
    .beta-badge {
      font-size: 11px;
      padding: 2px 6px;
      background: var(--warning-light);
      color: var(--warning-color);
      border-radius: 4px;
      margin-left: auto;
    }
    
    mat-card-actions {
      padding: 16px;
    }
  `],
})
export class DiagnosticsPanelComponent implements OnInit {
    @Input() patientId!: string;

    showQuestionnaire = true;
    questionnaireCompleted = false;
    liteRunInProgress = false;
    comprehensiveRunInProgress = false;

    liteTests: ActivityInfo[] = [
        { id: 'heterophoria', name: 'Heterophoria / Tropia', status: 'pending' },
        { id: 'accommodation', name: 'Accommodation Functions', status: 'pending' },
        { id: 'vergence-divergence', name: 'Fusional Vergence - Divergence', status: 'pending' },
        { id: 'vergence-convergence', name: 'Fusional Vergence - Convergence', status: 'pending' },
    ];

    comprehensiveTests: ActivityInfo[] = [
        { id: 'heterophoria', name: 'Heterophoria / Tropia', status: 'pending' },
        { id: 'accommodation', name: 'Accommodation Functions', status: 'pending' },
        { id: 'vergence-divergence', name: 'Fusional Vergence - Divergence', status: 'pending' },
        { id: 'vergence-convergence', name: 'Fusional Vergence - Convergence', status: 'pending' },
        { id: 'w4dt', name: 'Worth 4 Dot Test (W4DT)', status: 'pending' },
        { id: 'visual-functions', name: 'Visual Functions', status: 'pending' },
        { id: 'colour-vision', name: 'Colour Vision', status: 'pending' },
        { id: 'stereopsis-distance', name: 'Distance Stereopsis', status: 'pending' },
        { id: 'stereopsis-near', name: 'Near Stereopsis', status: 'pending' },
        { id: 'eye-movements-saccades', name: 'Eye Movements - Saccades', status: 'pending' },
        { id: 'eye-movements-pursuits', name: 'Eye Movements - Pursuits', status: 'pending' },
        { id: 'visual-memory', name: 'Visual Memory', status: 'pending' },
        { id: 'aniseikonia', name: 'Aniseikonia (Beta)', status: 'pending' },
        { id: 'eom-function', name: 'EOM Function (Beta)', status: 'pending' },
    ];

    constructor(
        private diagnosticService: DiagnosticService,
        private activityService: ActivityService,
        private router: Router,
    ) { }

    ngOnInit() {
        this.loadDiagnosticStatus();
    }

    loadDiagnosticStatus() {
        // Load current run status for this patient
    }

    startQuestionnaire() {
        // Open questionnaire dialog or navigate
    }

    startDiagnostic(packageId: 'lite' | 'comprehensive') {
        this.diagnosticService.startDiagnosticRun(this.patientId, packageId)
            .subscribe(run => {
                // Navigate to Activity Player with first test
                const firstActivity = packageId === 'lite'
                    ? this.liteTests[0].id
                    : this.comprehensiveTests[0].id;

                this.activityService.launchActivity(
                    firstActivity,
                    this.patientId,
                    run.id,
                );
            });
    }
}
