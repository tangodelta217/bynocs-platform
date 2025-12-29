/**
 * BYNOCS Clone - Calibration Module (Portal)
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

// Material
import { MatStepperModule } from '@angular/material/stepper';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSliderModule } from '@angular/material/slider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCheckboxModule } from '@angular/material/checkbox';

// Transloco
import { TranslocoModule } from '@ngneat/transloco';

// Components
import { CalibrationComponent } from './pages/calibration.component';

const routes: Routes = [
    { path: '', component: CalibrationComponent },
    { path: ':id', component: CalibrationComponent },
];

@NgModule({
    declarations: [CalibrationComponent],
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        RouterModule.forChild(routes),
        TranslocoModule,
        // Material
        MatStepperModule,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        MatRadioModule,
        MatSliderModule,
        MatTooltipModule,
        MatCheckboxModule,
    ],
})
export class CalibrationModule { }
