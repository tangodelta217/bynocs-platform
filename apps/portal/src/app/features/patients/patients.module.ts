/**
 * BYNOCS Clone - Patients Module
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// Material
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';

// Transloco
import { TranslocoModule } from '@ngneat/transloco';

// Pages
import { PatientListComponent } from './pages/patient-list/patient-list.component';
import { PatientDetailComponent } from './pages/patient-detail/patient-detail.component';
import { PatientCreateComponent } from './pages/patient-create/patient-create.component';

// Components
import { PatientInformationComponent } from './components/patient-information/patient-information.component';
import { ClinicalFindingsComponent } from './components/clinical-findings/clinical-findings.component';
import { DiagnosticsPanelComponent } from './components/diagnostics-panel/diagnostics-panel.component';
import { TherapyPanelComponent } from './components/therapy-panel/therapy-panel.component';
import { ReportsPanelComponent } from './components/reports-panel/reports-panel.component';

const routes: Routes = [
    {
        path: '',
        redirectTo: 'ViewAllPatients',
        pathMatch: 'full',
    },
    {
        path: 'ViewAllPatients',
        component: PatientListComponent,
    },
    {
        path: 'Create',
        component: PatientCreateComponent,
    },
    {
        path: 'Treatment/:id',
        component: PatientDetailComponent,
    },
    {
        path: 'Edit/:id',
        component: PatientCreateComponent,
    },
];

@NgModule({
    declarations: [
        PatientListComponent,
        PatientDetailComponent,
        PatientCreateComponent,
        PatientInformationComponent,
        ClinicalFindingsComponent,
        DiagnosticsPanelComponent,
        TherapyPanelComponent,
        ReportsPanelComponent,
    ],
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        RouterModule.forChild(routes),
        TranslocoModule,
        // Material
        MatCardModule,
        MatTableModule,
        MatPaginatorModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule,
        MatIconModule,
        MatTabsModule,
        MatExpansionModule,
        MatTooltipModule,
        MatDividerModule,
    ],
})
export class PatientsModule { }
