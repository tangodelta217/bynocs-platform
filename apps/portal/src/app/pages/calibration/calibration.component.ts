import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSliderModule } from '@angular/material/slider';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-calibration',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatCardModule,
        MatButtonModule,
        MatStepperModule,
        MatFormFieldModule,
        MatInputModule,
        MatSliderModule,
    ],
    template: `
    <div class="page-header">
      <h1>Screen Calibration</h1>
    </div>
    
    <mat-stepper linear #stepper>
      <!-- Step 1: Dimension Calibration -->
      <mat-step label="Dimension Calibration">
        <div class="step-content">
          <mat-card>
            <mat-card-header>
              <mat-card-title>5cm Reference Box</mat-card-title>
              <mat-card-subtitle>Adjust until the box measures exactly 5cm</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              <div class="calibration-box" [style.width.px]="boxSize" [style.height.px]="boxSize">
                <span>5 cm</span>
              </div>
              
              <mat-slider min="100" max="300" step="1" discrete>
                <input matSliderThumb [(ngModel)]="boxSize" />
              </mat-slider>
              
              <p class="hint">Use a physical ruler to verify the size</p>
              
              <div class="pixels-info">
                <strong>Pixels per cm:</strong> {{ (boxSize / 5).toFixed(1) }}
              </div>
            </mat-card-content>
          </mat-card>
        </div>
        
        <div class="step-actions">
          <button mat-button matStepperNext color="primary">Continue</button>
        </div>
      </mat-step>
      
      <!-- Step 2: Color Calibration - Left Eye -->
      <mat-step label="Left Eye Color">
        <div class="step-content">
          <mat-card>
            <mat-card-header>
              <mat-card-title>Left Eye (Red) Calibration</mat-card-title>
              <mat-card-subtitle>Put on glasses - only LEFT eye should see this</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              <div 
                class="color-box" 
                [style.background]="'rgb(' + leftRed + ', 0, 0)'"
              >
                <span style="color: white">LEFT EYE</span>
              </div>
              
              <mat-form-field appearance="outline">
                <mat-label>Red Intensity</mat-label>
                <input matInput type="number" [(ngModel)]="leftRed" min="0" max="255" />
              </mat-form-field>
            </mat-card-content>
          </mat-card>
        </div>
        
        <div class="step-actions">
          <button mat-button matStepperPrevious>Back</button>
          <button mat-button matStepperNext color="primary">Continue</button>
        </div>
      </mat-step>
      
      <!-- Step 3: Color Calibration - Right Eye -->
      <mat-step label="Right Eye Color">
        <div class="step-content">
          <mat-card>
            <mat-card-header>
              <mat-card-title>Right Eye (Cyan) Calibration</mat-card-title>
              <mat-card-subtitle>Only RIGHT eye should see this</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              <div 
                class="color-box" 
                [style.background]="'rgb(0, ' + rightGreen + ', ' + rightBlue + ')'"
              >
                <span style="color: black">RIGHT EYE</span>
              </div>
              
              <div class="color-controls">
                <mat-form-field appearance="outline">
                  <mat-label>Green Intensity</mat-label>
                  <input matInput type="number" [(ngModel)]="rightGreen" min="0" max="255" />
                </mat-form-field>
                
                <mat-form-field appearance="outline">
                  <mat-label>Blue Intensity</mat-label>
                  <input matInput type="number" [(ngModel)]="rightBlue" min="0" max="255" />
                </mat-form-field>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
        
        <div class="step-actions">
          <button mat-button matStepperPrevious>Back</button>
          <button mat-button matStepperNext color="primary">Continue</button>
        </div>
      </mat-step>
      
      <!-- Step 4: Summary -->
      <mat-step label="Complete">
        <div class="step-content">
          <mat-card>
            <mat-card-header>
              <mat-card-title>Calibration Complete</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="summary">
                <div class="summary-item">
                  <label>Pixels per cm:</label>
                  <span>{{ (boxSize / 5).toFixed(1) }}</span>
                </div>
                <div class="summary-item">
                  <label>Left Eye Color:</label>
                  <div class="color-preview" [style.background]="'rgb(' + leftRed + ', 0, 0)'"></div>
                </div>
                <div class="summary-item">
                  <label>Right Eye Color:</label>
                  <div class="color-preview" [style.background]="'rgb(0, ' + rightGreen + ', ' + rightBlue + ')'"></div>
                </div>
              </div>
            </mat-card-content>
            <mat-card-actions>
              <button mat-raised-button color="primary" (click)="saveCalibration()">
                Save Calibration
              </button>
            </mat-card-actions>
          </mat-card>
        </div>
        
        <div class="step-actions">
          <button mat-button matStepperPrevious>Back</button>
        </div>
      </mat-step>
    </mat-stepper>
  `,
    styles: [`
    .page-header h1 {
      font-size: 1.75rem;
      font-weight: 600;
      margin-bottom: 1.5rem;
    }
    
    .step-content {
      padding: 1.5rem 0;
    }
    
    .step-actions {
      display: flex;
      gap: 1rem;
      margin-top: 1rem;
    }
    
    .calibration-box {
      border: 2px solid #4f46e5;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 1.5rem auto;
      background: #f0f4ff;
    }
    
    .calibration-box span {
      font-weight: 600;
      color: #4f46e5;
    }
    
    .color-box {
      width: 200px;
      height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 1.5rem auto;
      border-radius: 8px;
      font-weight: 600;
      font-size: 1.25rem;
    }
    
    .color-controls {
      display: flex;
      gap: 1rem;
    }
    
    .hint {
      color: #718096;
      font-size: 0.875rem;
      text-align: center;
    }
    
    .pixels-info {
      text-align: center;
      margin-top: 1rem;
      font-size: 1.125rem;
    }
    
    .summary {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    
    .summary-item {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    
    .summary-item label {
      font-weight: 500;
      width: 150px;
    }
    
    .color-preview {
      width: 50px;
      height: 30px;
      border-radius: 4px;
    }
  `]
})
export class CalibrationComponent {
    boxSize = 192; // ~5cm at 38.4 px/cm
    leftRed = 231;  // #e74c3c
    rightGreen = 183;
    rightBlue = 235; // #00b7eb

    saveCalibration() {
        const profile = {
            pixelsPerCm: this.boxSize / 5,
            leftEyeColor: `rgb(${this.leftRed}, 0, 0)`,
            rightEyeColor: `rgb(0, ${this.rightGreen}, ${this.rightBlue})`,
            savedAt: new Date().toISOString(),
        };

        localStorage.setItem('bynocs_calibration', JSON.stringify(profile));
        alert('Calibration saved successfully!');
    }
}
