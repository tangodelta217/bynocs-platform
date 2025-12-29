/**
 * BYNOCS Clone - Auth Service
 * Authentication and session management
 */

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

import { environment } from '../../../../environments/environment';
import type { LoginRequest, LoginResponse, UserResponse } from '@bynocs/contracts';

const AUTH_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'current_user';

@Injectable({
    providedIn: 'root',
})
export class AuthService {
    private currentUserSubject = new BehaviorSubject<UserResponse | null>(null);
    currentUser$ = this.currentUserSubject.asObservable();

    private apiUrl = `${environment.apiUrl}/auth`;

    constructor(
        private http: HttpClient,
        private router: Router,
    ) {
        this.loadStoredUser();
    }

    private loadStoredUser() {
        const storedUser = localStorage.getItem(USER_KEY);
        if (storedUser) {
            this.currentUserSubject.next(JSON.parse(storedUser));
        }
    }

    login(credentials: LoginRequest): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
            tap(response => {
                this.storeTokens(response.accessToken, response.refreshToken);
                this.storeUser(response.user);
            }),
        );
    }

    logout(): void {
        this.http.post(`${this.apiUrl}/logout`, {}).subscribe();
        this.clearAuth();
        this.router.navigate(['/login']);
    }

    refreshToken(): Observable<{ accessToken: string; expiresIn: number }> {
        const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
        return this.http.post<{ accessToken: string; expiresIn: number }>(
            `${this.apiUrl}/refresh`,
            { refreshToken },
        ).pipe(
            tap(response => {
                localStorage.setItem(AUTH_TOKEN_KEY, response.accessToken);
            }),
        );
    }

    changePassword(currentPassword: string, newPassword: string): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/change-password`, {
            currentPassword,
            newPassword,
        });
    }

    getAccessToken(): string | null {
        return localStorage.getItem(AUTH_TOKEN_KEY);
    }

    isAuthenticated(): boolean {
        const token = this.getAccessToken();
        if (!token) return false;

        // Check if token is expired (simple check)
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.exp * 1000 > Date.now();
        } catch {
            return false;
        }
    }

    getCurrentUser(): UserResponse | null {
        return this.currentUserSubject.value;
    }

    private storeTokens(accessToken: string, refreshToken: string): void {
        localStorage.setItem(AUTH_TOKEN_KEY, accessToken);
        localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    }

    private storeUser(user: UserResponse): void {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        this.currentUserSubject.next(user);
    }

    private clearAuth(): void {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        this.currentUserSubject.next(null);
    }
}
