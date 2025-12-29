import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'patients',
        pathMatch: 'full',
    },
    {
        path: 'patients',
        loadComponent: () =>
            import('./pages/patients/patient-list.component').then(m => m.PatientListComponent),
    },
    {
        path: 'patients/:id',
        loadComponent: () =>
            import('./pages/patients/patient-detail.component').then(m => m.PatientDetailComponent),
    },
    {
        path: 'calibration',
        loadComponent: () =>
            import('./pages/calibration/calibration.component').then(m => m.CalibrationComponent),
    },
    {
        path: '**',
        redirectTo: 'patients',
    },
];
