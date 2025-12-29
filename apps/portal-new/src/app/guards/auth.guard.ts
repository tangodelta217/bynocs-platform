/**
 * BYNOCS - Auth Guard
 * Protects routes from unauthenticated access
 */

import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (authService.isAuthenticated()) {
        return true;
    }

    // Redirect to login with return URL
    router.navigate(['/login'], {
        queryParams: { returnUrl: state.url }
    });
    return false;
};

/**
 * Guard that redirects authenticated users away from login
 */
export const guestGuard: CanActivateFn = () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isAuthenticated()) {
        return true;
    }

    // Already logged in, redirect to dashboard
    router.navigate(['/']);
    return false;
};
