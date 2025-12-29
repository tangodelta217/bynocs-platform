/**
 * BYNOCS - Auth Service
 * Handles authentication state and API calls
 */

import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';

export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
}

export interface AuthResponse {
    accessToken: string;
    expiresIn: number;
    user: User;
}

const TOKEN_KEY = 'bynocs_access_token';
const USER_KEY = 'bynocs_user';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly apiUrl = 'http://localhost:3000';

    // Signals for reactive state
    private _user = signal<User | null>(null);
    private _token = signal<string | null>(null);

    // Computed states
    readonly user = this._user.asReadonly();
    readonly token = this._token.asReadonly();
    readonly isAuthenticated = computed(() => !!this._token());
    readonly isAdmin = computed(() => this._user()?.role === 'admin');

    constructor(
        private http: HttpClient,
        private router: Router
    ) {
        this.loadFromStorage();
    }

    /**
     * Load auth state from localStorage
     */
    private loadFromStorage(): void {
        const token = localStorage.getItem(TOKEN_KEY);
        const userJson = localStorage.getItem(USER_KEY);

        if (token && userJson) {
            try {
                this._token.set(token);
                this._user.set(JSON.parse(userJson));
            } catch {
                this.clearStorage();
            }
        }
    }

    /**
     * Save auth state to localStorage
     */
    private saveToStorage(token: string, user: User): void {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
    }

    /**
     * Clear auth state from localStorage
     */
    private clearStorage(): void {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
    }

    /**
     * Login with email and password
     */
    login(email: string, password: string): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, { email, password })
            .pipe(
                tap(response => {
                    this._token.set(response.accessToken);
                    this._user.set(response.user);
                    this.saveToStorage(response.accessToken, response.user);
                }),
                catchError(error => {
                    console.error('Login failed:', error);
                    return throwError(() => error);
                })
            );
    }

    /**
     * Logout and redirect to login
     */
    logout(): void {
        this._token.set(null);
        this._user.set(null);
        this.clearStorage();
        this.router.navigate(['/login']);
    }

    /**
     * Get current access token
     */
    getToken(): string | null {
        return this._token();
    }

    /**
     * Refresh token
     */
    refreshToken(): Observable<{ accessToken: string }> {
        return this.http.post<{ accessToken: string }>(`${this.apiUrl}/auth/refresh`, {})
            .pipe(
                tap(response => {
                    this._token.set(response.accessToken);
                    localStorage.setItem(TOKEN_KEY, response.accessToken);
                })
            );
    }
}
