/**
 * BYNOCS Clone - Calibration Page Component
 * Dimension and color calibration for accurate visual measurements
 */

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { CalibrationService } from '../../core/services/calibration.service';
import type { CalibrationProfileResponse, SaveCalibrationProfileRequest } from '@bynocs/contracts';

type CalibrationStep = 'dimension' | 'color-left' | 'color-right' | 'complete';

@Component({
    selector: 'app-calibration',
    template: `
    <div class="calibration-container">
      <div class="calibration-header">
        <button mat-icon-button (click)="goBack()">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h1>{{ 'portal.calibration.title' | transloco }}</h1>
      </div>
      
      <!-- Step Indicator -->
      <mat-stepper [selectedIndex]="currentStepIndex" (selectionChange)="onStepChange($event)" linear>
        <!-- Step 1: Dimension Calibration -->
        <mat-step [completed]="dimensionCalibrated">
          <ng-template matStepLabel>
            {{ 'portal.calibration.dimension.title' | transloco }}
          </ng-template>
          
          <div class="step-content">
            <div class="instruction-card">
              <mat-icon>straighten</mat-icon>
              <h2>{{ 'portal.calibration.dimension.instruction' | transloco }}</h2>
              <p>{{ 'portal.calibration.dimension.description' | transloco }}</p>
            </div>
            
            <!-- 5cm Calibration Box -->
            <div class="calibration-box-container">
              <div 
                class="calibration-box" 
                [style.width.px]="boxWidthPx"
                [style.height.px]="boxWidthPx"
              >
                <span>5 cm</span>
              </div>
              
              <div class="box-controls">
                <button mat-fab color="primary" (click)="decreaseBoxSize()">
                  <mat-icon>remove</mat-icon>
                </button>
                <span class="size-display">{{ boxWidthPx }}px</span>
                <button mat-fab color="primary" (click)="increaseBoxSize()">
                  <mat-icon>add</mat-icon>
                </button>
              </div>
              
              <p class="helper-text">
                {{ 'portal.calibration.dimension.helper' | transloco }}
              </p>
            </div>
            
            <!-- VA Notation Selector -->
            <div class="notation-selector">
              <mat-label>{{ 'portal.calibration.dimension.notation' | transloco }}</mat-label>
              <mat-radio-group [(ngModel)]="vaNotation">
                <mat-radio-button value="6/6">6/6 (Metric)</mat-radio-button>
                <mat-radio-button value="20/20">20/20 (Imperial)</mat-radio-button>
              </mat-radio-group>
            </div>
            
            <div class="step-actions">
              <button mat-raised-button color="primary" (click)="confirmDimension()">
                {{ 'portal.common.next' | transloco }}
                <mat-icon>arrow_forward</mat-icon>
              </button>
            </div>
          </div>
        </mat-step>
        
        <!-- Step 2: Color Calibration - Left Eye -->
        <mat-step [completed]="leftEyeCalibrated">
          <ng-template matStepLabel>
            {{ 'portal.calibration.color.leftEye' | transloco }}
          </ng-template>
          
          <div class="step-content">
            <div class="instruction-card color-left">
              <mat-icon>visibility</mat-icon>
              <h2>{{ 'portal.calibration.color.leftEyeTitle' | transloco }}</h2>
              <p>{{ 'portal.calibration.color.leftEyeDescription' | transloco }}</p>
            </div>
            
            <div class="color-calibration-area">
              <!-- Color Preview -->
              <div class="eye-preview left-eye">
                <div 
                  class="color-sample"
                  [style.backgroundColor]="leftEyeColor"
                  [style.opacity]="leftEyeIntensity / 255"
                ></div>
              </div>
              
              <!-- Color Picker -->
              <div class="color-controls">
                <mat-form-field appearance="outline">
                  <mat-label>{{ 'portal.calibration.color.hue' | transloco }}</mat-label>
                  <input matInput type="color" [(ngModel)]="leftEyeColor" />
                </mat-form-field>
                
                <mat-label>{{ 'portal.calibration.color.intensity' | transloco }}</mat-label>
                <mat-slider min="0" max="255" step="1" discrete>
                  <input matSliderThumb [(ngModel)]="leftEyeIntensity" />
                </mat-slider>
                <span class="intensity-value">{{ leftEyeIntensity }}</span>
              </div>
              
              <div class="preset-colors">
                <button 
                  *ngFor="let preset of colorPresets"
                  mat-mini-fab 
                  [style.backgroundColor]="preset.color"
                  (click)="applyPreset('left', preset)"
                  [matTooltip]="preset.name"
                >
                </button>
              </div>
            </div>
            
            <div class="step-actions">
              <button mat-stroked-button (click)="previousStep()">
                <mat-icon>arrow_back</mat-icon>
                {{ 'portal.common.back' | transloco }}
              </button>
              <button mat-raised-button color="primary" (click)="confirmLeftEye()">
                {{ 'portal.common.next' | transloco }}
                <mat-icon>arrow_forward</mat-icon>
              </button>
            </div>
          </div>
        </mat-step>
        
        <!-- Step 3: Color Calibration - Right Eye -->
        <mat-step [completed]="rightEyeCalibrated">
          <ng-template matStepLabel>
            {{ 'portal.calibration.color.rightEye' | transloco }}
          </ng-template>
          
          <div class="step-content">
            <div class="instruction-card color-right">
              <mat-icon>visibility</mat-icon>
              <h2>{{ 'portal.calibration.color.rightEyeTitle' | transloco }}</h2>
              <p>{{ 'portal.calibration.color.rightEyeDescription' | transloco }}</p>
            </div>
            
            <div class="color-calibration-area">
              <!-- Color Preview -->
              <div class="eye-preview right-eye">
                <div 
                  class="color-sample"
                  [style.backgroundColor]="rightEyeColor"
                  [style.opacity]="rightEyeIntensity / 255"
                ></div>
              </div>
              
              <!-- Color Controls -->
              <div class="color-controls">
                <mat-form-field appearance="outline">
                  <mat-label>{{ 'portal.calibration.color.hue' | transloco }}</mat-label>
                  <input matInput type="color" [(ngModel)]="rightEyeColor" />
                </mat-form-field>
                
                <mat-label>{{ 'portal.calibration.color.intensity' | transloco }}</mat-label>
                <mat-slider min="0" max="255" step="1" discrete>
                  <input matSliderThumb [(ngModel)]="rightEyeIntensity" />
                </mat-slider>
                <span class="intensity-value">{{ rightEyeIntensity }}</span>
              </div>
              
              <div class="preset-colors">
                <button 
                  *ngFor="let preset of colorPresets"
                  mat-mini-fab 
                  [style.backgroundColor]="preset.color"
                  (click)="applyPreset('right', preset)"
                  [matTooltip]="preset.name"
                >
                </button>
              </div>
            </div>
            
            <div class="step-actions">
              <button mat-stroked-button (click)="previousStep()">
                <mat-icon>arrow_back</mat-icon>
                {{ 'portal.common.back' | transloco }}
              </button>
              <button mat-raised-button color="primary" (click)="confirmRightEye()">
                {{ 'portal.common.next' | transloco }}
                <mat-icon>arrow_forward</mat-icon>
              </button>
            </div>
          </div>
        </mat-step>
        
        <!-- Step 4: Complete -->
        <mat-step>
          <ng-template matStepLabel>
            {{ 'portal.calibration.complete.title' | transloco }}
          </ng-template>
          
          <div class="step-content">
            <div class="complete-card">
              <mat-icon class="success-icon">check_circle</mat-icon>
              <h2>{{ 'portal.calibration.complete.message' | transloco }}</h2>
              
              <div class="summary-card">
                <h3>{{ 'portal.calibration.complete.summary' | transloco }}</h3>
                <dl>
                  <dt>{{ 'portal.calibration.dimension.pixelsPerCm' | transloco }}</dt>
                  <dd>{{ pixelsPerCm.toFixed(2) }} px/cm</dd>
                  
                  <dt>{{ 'portal.calibration.dimension.notation' | transloco }}</dt>
                  <dd>{{ vaNotation }}</dd>
                  
                  <dt>{{ 'portal.calibration.color.leftEye' | transloco }}</dt>
                  <dd>
                    <span class="color-swatch" [style.backgroundColor]="leftEyeColor"></span>
                    {{ leftEyeIntensity }}
                  </dd>
                  
                  <dt>{{ 'portal.calibration.color.rightEye' | transloco }}</dt>
                  <dd>
                    <span class="color-swatch" [style.backgroundColor]="rightEyeColor"></span>
                    {{ rightEyeIntensity }}
                  </dd>
                </dl>
              </div>
              
              <!-- Profile Name -->
              <mat-form-field appearance="outline" class="profile-name">
                <mat-label>{{ 'portal.calibration.complete.profileName' | transloco }}</mat-label>
                <input matInput [(ngModel)]="profileName" />
              </mat-form-field>
              
              <mat-checkbox [(ngModel)]="isDefault">
                {{ 'portal.calibration.complete.setAsDefault' | transloco }}
              </mat-checkbox>
            </div>
            
            <div class="step-actions">
              <button mat-stroked-button (click)="previousStep()">
                <mat-icon>arrow_back</mat-icon>
                {{ 'portal.common.back' | transloco }}
              </button>
              <button mat-raised-button color="primary" (click)="saveProfile()" [disabled]="saving">
                <mat-icon>save</mat-icon>
                {{ 'portal.common.save' | transloco }}
              </button>
            </div>
          </div>
        </mat-step>
      </mat-stepper>
    </div>
  `,
    styles: [`
    .calibration-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 24px;
    }
    
    .calibration-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
    }
    
    .calibration-header h1 {
      margin: 0;
      font-size: 24px;
    }
    
    .step-content {
      padding: 24px 0;
    }
    
    .instruction-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px;
      background: var(--surface-secondary);
      border-radius: 12px;
      text-align: center;
      margin-bottom: 24px;
    }
    
    .instruction-card mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: var(--primary-color);
      margin-bottom: 16px;
    }
    
    .instruction-card.color-left mat-icon { color: #e74c3c; }
    .instruction-card.color-right mat-icon { color: #3498db; }
    
    .calibration-box-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 32px;
    }
    
    .calibration-box {
      border: 3px dashed var(--primary-color);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      font-weight: 500;
      color: var(--primary-color);
      margin-bottom: 24px;
      transition: all 0.2s ease;
    }
    
    .box-controls {
      display: flex;
      align-items: center;
      gap: 24px;
    }
    
    .size-display {
      font-size: 20px;
      font-weight: 500;
      min-width: 80px;
      text-align: center;
    }
    
    .helper-text {
      margin-top: 16px;
      color: var(--text-secondary);
      font-size: 14px;
    }
    
    .notation-selector {
      margin-top: 24px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .notation-selector mat-radio-group {
      display: flex;
      gap: 24px;
    }
    
    .color-calibration-area {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
    }
    
    .eye-preview {
      width: 200px;
      height: 200px;
      border-radius: 50%;
      overflow: hidden;
      border: 4px solid var(--border-light);
    }
    
    .left-eye { border-color: #e74c3c; }
    .right-eye { border-color: #3498db; }
    
    .color-sample {
      width: 100%;
      height: 100%;
    }
    
    .color-controls {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      width: 300px;
    }
    
    .intensity-value {
      font-weight: 500;
      min-width: 40px;
      text-align: center;
    }
    
    .preset-colors {
      display: flex;
      gap: 12px;
    }
    
    .step-actions {
      display: flex;
      justify-content: center;
      gap: 16px;
      margin-top: 32px;
    }
    
    .complete-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
    
    .success-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: var(--success-color);
      margin-bottom: 16px;
    }
    
    .summary-card {
      background: var(--surface-secondary);
      border-radius: 12px;
      padding: 24px;
      margin: 24px 0;
      width: 100%;
      max-width: 400px;
    }
    
    .summary-card dl {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin: 16px 0 0 0;
    }
    
    .summary-card dt {
      text-align: right;
      color: var(--text-secondary);
    }
    
    .summary-card dd {
      text-align: left;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    .color-swatch {
      width: 20px;
      height: 20px;
      border-radius: 4px;
      border: 1px solid var(--border-light);
    }
    
    .profile-name {
      width: 100%;
      max-width: 300px;
    }
  `],
})
export class CalibrationComponent implements OnInit {
    // Step tracking
    currentStepIndex = 0;
    dimensionCalibrated = false;
    leftEyeCalibrated = false;
    rightEyeCalibrated = false;

    // Dimension calibration
    boxWidthPx = 189; // Default: 5cm at 96 DPI
    vaNotation: '6/6' | '20/20' = '6/6';

    // Color calibration
    leftEyeColor = '#e74c3c'; // Red for left eye (common anaglyph)
    leftEyeIntensity = 200;
    rightEyeColor = '#00b7eb'; // Cyan for right eye
    rightEyeIntensity = 200;

    // Profile
    profileName = 'Default Profile';
    isDefault = true;
    saving = false;

    // Presets
    colorPresets = [
        { name: 'Red', color: '#e74c3c' },
        { name: 'Cyan', color: '#00b7eb' },
        { name: 'Green', color: '#2ecc71' },
        { name: 'Blue', color: '#3498db' },
        { name: 'Magenta', color: '#9b59b6' },
    ];

    constructor(
        private calibrationService: CalibrationService,
        private router: Router,
        private route: ActivatedRoute,
    ) { }

    ngOnInit() {
        // Load existing profile if editing
        const profileId = this.route.snapshot.params['id'];
        if (profileId) {
            this.loadProfile(profileId);
        }
    }

    get pixelsPerCm(): number {
        return this.boxWidthPx / 5;
    }

    loadProfile(id: string) {
        this.calibrationService.getProfile(id).subscribe(profile => {
            this.boxWidthPx = profile.pixelsPerCm * 5;
            this.vaNotation = profile.vaNotation;
            this.leftEyeColor = profile.colorCalibration.leftEye.color;
            this.leftEyeIntensity = profile.colorCalibration.leftEye.intensity;
            this.rightEyeColor = profile.colorCalibration.rightEye.color;
            this.rightEyeIntensity = profile.colorCalibration.rightEye.intensity;
            this.profileName = profile.name;
            this.isDefault = profile.isDefault;
        });
    }

    goBack() {
        this.router.navigate(['/Patient/ViewAllPatients']);
    }

    // Dimension controls
    increaseBoxSize() {
        this.boxWidthPx = Math.min(400, this.boxWidthPx + 5);
    }

    decreaseBoxSize() {
        this.boxWidthPx = Math.max(50, this.boxWidthPx - 5);
    }

    confirmDimension() {
        this.dimensionCalibrated = true;
        this.currentStepIndex = 1;
    }

    // Color controls
    applyPreset(eye: 'left' | 'right', preset: { color: string }) {
        if (eye === 'left') {
            this.leftEyeColor = preset.color;
        } else {
            this.rightEyeColor = preset.color;
        }
    }

    confirmLeftEye() {
        this.leftEyeCalibrated = true;
        this.currentStepIndex = 2;
    }

    confirmRightEye() {
        this.rightEyeCalibrated = true;
        this.currentStepIndex = 3;
    }

    previousStep() {
        if (this.currentStepIndex > 0) {
            this.currentStepIndex--;
        }
    }

    onStepChange(event: any) {
        this.currentStepIndex = event.selectedIndex;
    }

    saveProfile() {
        this.saving = true;

        const request: SaveCalibrationProfileRequest = {
            name: this.profileName,
            pixelsPerCm: this.pixelsPerCm,
            vaNotation: this.vaNotation,
            colorCalibration: {
                leftEye: {
                    color: this.leftEyeColor,
                    intensity: this.leftEyeIntensity,
                },
                rightEye: {
                    color: this.rightEyeColor,
                    intensity: this.rightEyeIntensity,
                },
            },
            isDefault: this.isDefault,
        };

        this.calibrationService.saveProfile(request).subscribe({
            next: () => {
                this.router.navigate(['/Patient/ViewAllPatients']);
            },
            error: (err) => {
                console.error('Failed to save calibration profile', err);
                this.saving = false;
            },
        });
    }
}
