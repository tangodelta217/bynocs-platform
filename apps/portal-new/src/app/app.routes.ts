/**
 * BYNOCS Portal - App Routes
 * With auth guards
 */

import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';

export const routes: Routes = [
    // Public routes
    {
        path: 'login',
        loadComponent: () =>
            import('./pages/login/login.component').then(m => m.LoginComponent),
        canActivate: [guestGuard],
    },

    // Protected routes
    {
        path: '',
        redirectTo: 'patients',
        pathMatch: 'full',
    },
    {
        path: 'patients',
        loadComponent: () =>
            import('./pages/patients/patient-list.component').then(m => m.PatientListComponent),
        canActivate: [authGuard],
    },
    {
        path: 'patients/new',
        loadComponent: () =>
            import('./pages/patients/patient-form.component').then(m => m.PatientFormComponent),
        canActivate: [authGuard],
    },
    {
        path: 'patients/:id',
        loadComponent: () =>
            import('./pages/patients/patient-detail.component').then(m => m.PatientDetailComponent),
        canActivate: [authGuard],
    },

    // Catch-all redirect
    {
        path: '**',
        redirectTo: 'patients',
    },
];
