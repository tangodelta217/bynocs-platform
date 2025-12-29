/**
 * BYNOCS - Login Page
 * Using Reactive Forms for reliable form handling
 */

import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { TranslateModule } from '@ngx-translate/core';
import { I18nService } from '../../services/i18n.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, TranslateModule],
    template: `
        <div class="login-container">
            <div class="login-card">
                <div class="login-header">
                    <h1>BYNOCS</h1>
                    <p>{{ 'portal.login.title' | translate }}</p>
                </div>

                <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
                    <div class="form-group">
                        <label for="email">{{ 'portal.login.email' | translate }}</label>
                        <input
                            type="email"
                            id="email"
                            formControlName="email"
                            placeholder="admin@bynocs.local"
                        />
                    </div>

                    <div class="form-group">
                        <label for="password">{{ 'portal.login.password' | translate }}</label>
                        <input
                            type="password"
                            id="password"
                            formControlName="password"
                            placeholder="••••••••"
                        />
                    </div>

                    <div *ngIf="error()" class="error-message">
                        {{ error() }}
                    </div>

                    <button
                        type="submit"
                        class="btn-login"
                        [disabled]="!loginForm.valid || loading()"
                    >
                        <span *ngIf="loading()">{{ 'portal.login.signingIn' | translate }}</span>
                        <span *ngIf="!loading()">{{ 'portal.login.signIn' | translate }}</span>
                    </button>
                </form>

                <div class="login-footer">
                    <p>{{ 'portal.login.demoCredentials' | translate }}</p>
                    <span class="credentials">{{ demoEmail }} • {{ demoPassword }}</span>
                </div>


            </div>
        </div>
    `,
    styles: [`
        .login-container {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%);
            padding: 20px;
        }

        .login-card {
            width: 100%;
            max-width: 400px;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 16px;
            padding: 40px;
            backdrop-filter: blur(10px);
        }

        .login-header {
            text-align: center;
            margin-bottom: 32px;
        }

        .login-header h1 {
            font-size: 32px;
            font-weight: 700;
            font-style: italic;
            color: #ffffff;
            margin: 0;
            letter-spacing: 2px;
        }

        .login-header p {
            color: #888;
            margin-top: 8px;
        }

        .form-group {
            margin-bottom: 20px;
        }

        .form-group label {
            display: block;
            color: #aaa;
            font-size: 14px;
            margin-bottom: 8px;
        }

        .form-group input {
            width: 100%;
            padding: 14px 16px;
            background: rgba(0, 0, 0, 0.3);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 8px;
            color: #fff;
            font-size: 16px;
            transition: border-color 0.2s;
            box-sizing: border-box;
        }

        .form-group input:focus {
            outline: none;
            border-color: #4ecdc4;
        }

        .form-group input::placeholder {
            color: #666;
        }

        .form-group input.ng-invalid.ng-touched {
            border-color: #ff6b6b;
        }

        .error-message {
            background: rgba(255, 107, 107, 0.1);
            border: 1px solid rgba(255, 107, 107, 0.3);
            color: #ff6b6b;
            padding: 12px;
            border-radius: 8px;
            margin-bottom: 20px;
            font-size: 14px;
        }

        .btn-login {
            width: 100%;
            padding: 14px;
            background: linear-gradient(90deg, #4ecdc4, #44a8a0);
            border: none;
            border-radius: 8px;
            color: #000;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: transform 0.2s, opacity 0.2s;
        }

        .btn-login:hover:not(:disabled) {
            transform: translateY(-2px);
        }

        .btn-login:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }

        .login-footer {
            margin-top: 32px;
            text-align: center;
            color: #666;
            font-size: 12px;
        }

        .login-footer code {
            display: block;
            margin-top: 8px;
            background: rgba(0, 0, 0, 0.3);
            padding: 8px 12px;
            border-radius: 4px;
            color: #888;
        }
    `]
})
export class LoginComponent {
    loginForm: FormGroup;
    loading = signal(false);
    error = signal<string | null>(null);

    // Demo credentials (displayed in footer)
    demoEmail = 'admin@bynocs.local';
    demoPassword = 'Admin123!';

    private returnUrl = '/';


    constructor(
        private fb: FormBuilder,
        private authService: AuthService,
        private router: Router,
        private route: ActivatedRoute,
        private i18n: I18nService  // Ensures translations are loaded
    ) {
        this.loginForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(6)]]
        });

        this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
    }

    onSubmit(): void {
        if (this.loginForm.invalid) {
            console.log('Form invalid:', this.loginForm.errors);
            return;
        }

        const { email, password } = this.loginForm.value;
        console.log('Submitting login:', { email, passwordLength: password?.length });

        this.loading.set(true);
        this.error.set(null);

        this.authService.login(email, password).subscribe({
            next: (response) => {
                console.log('Login success:', response);
                this.router.navigateByUrl(this.returnUrl);
            },
            error: (err) => {
                console.error('Login error:', err);
                this.loading.set(false);
                this.error.set(err.error?.message || 'Invalid email or password');
            }
        });
    }
}
