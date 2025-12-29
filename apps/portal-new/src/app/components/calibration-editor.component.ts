/**
 * BYNOCS Portal - Calibration Editor Component
 */

import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSliderModule } from '@angular/material/slider';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { ApiService } from '../services/api.service';
import { CalibrationProfile, AnaglyphMode } from '../models';

@Component({
  selector: 'app-calibration-editor',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSliderModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatCheckboxModule,
  ],
  template: `
    <mat-card class="calibration-card">
      <mat-card-header>
        <mat-card-title>
          <mat-icon>settings</mat-icon>
          Calibration Settings
        </mat-card-title>
      </mat-card-header>

      <mat-card-content>
        @if (loading) {
          <div class="loading">
            <mat-spinner diameter="32"></mat-spinner>
          </div>
        } @else {
          <form [formGroup]="form">
            <!-- Viewing Setup -->
            <h3>Viewing Setup</h3>
            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>Viewing Distance (cm)</mat-label>
                <input matInput type="number" formControlName="viewingDistanceCm">
                <mat-hint>Distance from screen to eyes</mat-hint>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>IPD (mm)</mat-label>
                <input matInput type="number" formControlName="ipdMm">
                <mat-hint>Interpupillary distance</mat-hint>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Screen Width (cm)</mat-label>
                <input matInput type="number" formControlName="screenWidthCm">
                <mat-hint>Physical screen width</mat-hint>
              </mat-form-field>
            </div>

            <!-- Anaglyph Settings -->
            <h3>Dichoptic / Anaglyph</h3>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Anaglyph Mode</mat-label>
              <mat-select formControlName="anaglyphMode">
                <mat-option value="none">None (Monocular)</mat-option>
                <mat-option value="red-cyan">Red/Cyan Glasses</mat-option>
                <mat-option value="red-blue">Red/Blue Glasses</mat-option>
                <mat-option value="red-green">Red/Green Glasses</mat-option>
              </mat-select>
            </mat-form-field>

            <!-- Eye-specific settings -->
            @if (form.value.anaglyphMode !== 'none') {
              <h3>Eye-Specific Adjustments</h3>
              
              <div class="eye-settings">
                <div class="eye-column">
                  <h4>Left Eye</h4>
                  <div class="slider-row">
                    <label>Brightness</label>
                    <mat-slider min="0" max="1" step="0.05" discrete>
                      <input matSliderThumb formControlName="eyeBrightnessLeft">
                    </mat-slider>
                    <span>{{ form.value.eyeBrightnessLeft | number:'1.2-2' }}</span>
                  </div>
                  <div class="slider-row">
                    <label>Contrast</label>
                    <mat-slider min="0" max="1" step="0.05" discrete>
                      <input matSliderThumb formControlName="eyeContrastLeft">
                    </mat-slider>
                    <span>{{ form.value.eyeContrastLeft | number:'1.2-2' }}</span>
                  </div>
                </div>

                <div class="eye-column">
                  <h4>Right Eye</h4>
                  <div class="slider-row">
                    <label>Brightness</label>
                    <mat-slider min="0" max="1" step="0.05" discrete>
                      <input matSliderThumb formControlName="eyeBrightnessRight">
                    </mat-slider>
                    <span>{{ form.value.eyeBrightnessRight | number:'1.2-2' }}</span>
                  </div>
                  <div class="slider-row">
                    <label>Contrast</label>
                    <mat-slider min="0" max="1" step="0.05" discrete>
                      <input matSliderThumb formControlName="eyeContrastRight">
                    </mat-slider>
                    <span>{{ form.value.eyeContrastRight | number:'1.2-2' }}</span>
                  </div>
                </div>
              </div>
            }

            <!-- Actions -->
            <div class="actions">
              <button mat-button type="button" (click)="resetToDefaults()">
                Reset to Defaults
              </button>
              <button mat-raised-button color="primary" (click)="save()" [disabled]="saving">
                @if (saving) {
                  <mat-spinner diameter="20"></mat-spinner>
                } @else {
                  Save Calibration
                }
              </button>
            </div>
          </form>
        }
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .calibration-card {
      max-width: 700px;
    }

    mat-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    h3 {
      margin: 24px 0 16px;
      color: #666;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    h3:first-of-type {
      margin-top: 0;
    }

    .form-row {
      display: flex;
      gap: 16px;
    }

    .form-row mat-form-field {
      flex: 1;
    }

    .full-width {
      width: 100%;
    }

    .eye-settings {
      display: flex;
      gap: 32px;
    }

    .eye-column {
      flex: 1;
      padding: 16px;
      background: #f5f5f5;
      border-radius: 8px;
    }

    .eye-column h4 {
      margin: 0 0 16px;
      color: #333;
    }

    .slider-row {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 12px;
    }

    .slider-row label {
      width: 80px;
      font-size: 14px;
      color: #666;
    }

    .slider-row mat-slider {
      flex: 1;
    }

    .slider-row span {
      width: 40px;
      text-align: right;
      font-family: monospace;
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 16px;
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid #e0e0e0;
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 32px;
    }
  `],
})
export class CalibrationEditorComponent implements OnInit {
  @Input() patientId!: string;
  @Output() saved = new EventEmitter<CalibrationProfile>();

  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);

  profile: CalibrationProfile | null = null;
  loading = true;
  saving = false;

  form = this.fb.group({
    viewingDistanceCm: [60],
    ipdMm: [63],
    screenWidthCm: [50],
    anaglyphMode: ['none' as AnaglyphMode],
    eyeBrightnessLeft: [1.0],
    eyeBrightnessRight: [1.0],
    eyeContrastLeft: [1.0],
    eyeContrastRight: [1.0],
  });

  ngOnInit(): void {
    this.loadCalibration();
  }

  loadCalibration(): void {
    this.loading = true;
    this.api.getDefaultCalibration(this.patientId).subscribe({
      next: (profile) => {
        this.profile = profile;
        this.form.patchValue({
          viewingDistanceCm: profile.viewingDistanceCm,
          ipdMm: profile.ipdMm,
          screenWidthCm: profile.screenWidthCm,
          anaglyphMode: profile.anaglyphMode,
          eyeBrightnessLeft: profile.eyeBrightnessLeft,
          eyeBrightnessRight: profile.eyeBrightnessRight,
          eyeContrastLeft: profile.eyeContrastLeft,
          eyeContrastRight: profile.eyeContrastRight,
        });
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  save(): void {
    if (!this.profile) return;

    this.saving = true;
    this.api.updateCalibration(this.profile.id, this.form.value as any).subscribe({
      next: (updated) => {
        this.profile = updated;
        this.saving = false;
        this.snackBar.open('Calibration saved', 'Close', { duration: 3000 });
        this.saved.emit(updated);
      },
      error: () => {
        this.saving = false;
        this.snackBar.open('Error saving calibration', 'Close', { duration: 3000 });
      },
    });
  }

  resetToDefaults(): void {
    this.form.patchValue({
      viewingDistanceCm: 60,
      ipdMm: 63,
      screenWidthCm: 50,
      anaglyphMode: 'none',
      eyeBrightnessLeft: 1.0,
      eyeBrightnessRight: 1.0,
      eyeContrastLeft: 1.0,
      eyeContrastRight: 1.0,
    });
  }
}
