/**
 * BYNOCS Portal - Patient Form Component
 */

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { ApiService } from '../../services/api.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    TranslateModule,
  ],
  template: `
    <div class="form-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>{{ 'portal.patients.addNew' | translate }}</mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>{{ 'portal.patient.info.firstName' | translate }}</mat-label>
                <input matInput formControlName="firstName" required>
                @if (form.get('firstName')?.hasError('required')) {
                  <mat-error>{{ 'portal.patient.form.firstNameRequired' | translate }}</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>{{ 'portal.patient.info.lastName' | translate }}</mat-label>
                <input matInput formControlName="lastName" required>
                @if (form.get('lastName')?.hasError('required')) {
                  <mat-error>{{ 'portal.patient.form.lastNameRequired' | translate }}</mat-error>
                }
              </mat-form-field>
            </div>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>{{ 'portal.patient.info.email' | translate }}</mat-label>
              <input matInput formControlName="email" type="email" required>
              @if (form.get('email')?.hasError('required')) {
                <mat-error>{{ 'portal.patient.form.emailRequired' | translate }}</mat-error>
              }
              @if (form.get('email')?.hasError('email')) {
                <mat-error>{{ 'portal.patient.form.emailInvalid' | translate }}</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>{{ 'portal.patient.info.phone' | translate }}</mat-label>
              <input matInput formControlName="phone" type="tel">
            </mat-form-field>

            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>{{ 'portal.patient.info.dob' | translate }}</mat-label>
                <input matInput [matDatepicker]="picker" formControlName="dateOfBirth">
                <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
                <mat-datepicker #picker></mat-datepicker>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>{{ 'portal.patient.info.gender' | translate }}</mat-label>
                <mat-select formControlName="gender">
                  <mat-option value="male">{{ 'portal.patient.info.gender.male' | translate }}</mat-option>
                  <mat-option value="female">{{ 'portal.patient.info.gender.female' | translate }}</mat-option>
                  <mat-option value="other">{{ 'portal.patient.info.gender.other' | translate }}</mat-option>
                </mat-select>
              </mat-form-field>
            </div>

            <div class="actions">
              <button mat-button type="button" routerLink="/patients">{{ 'portal.common.cancel' | translate }}</button>
              <button mat-raised-button color="primary" type="submit" [disabled]="!form.valid || submitting">
                @if (submitting) {
                  <mat-spinner diameter="20"></mat-spinner>
                } @else {
                  {{ 'portal.patients.create' | translate }}
                }
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .form-container {
      padding: 24px;
      max-width: 600px;
      margin: 0 auto;
    }

    mat-card-header {
      margin-bottom: 24px;
    }

    mat-card-title {
      font-size: 24px;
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

    mat-form-field {
      margin-bottom: 8px;
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 16px;
      margin-top: 24px;
    }
  `],
})
export class PatientFormComponent {
  private api = inject(ApiService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  submitting = false;

  form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    dateOfBirth: [null as Date | null],
    gender: [''],
  });

  onSubmit(): void {
    if (!this.form.valid) return;

    this.submitting = true;

    const data = {
      firstName: this.form.value.firstName!,
      lastName: this.form.value.lastName!,
      email: this.form.value.email!,
      phone: this.form.value.phone || undefined,
      dateOfBirth: this.form.value.dateOfBirth?.toISOString().split('T')[0],
      gender: this.form.value.gender as 'male' | 'female' | 'other' | undefined,
    };

    this.api.createPatient(data).subscribe({
      next: (patient) => {
        this.snackBar.open('Patient created successfully', 'Close', { duration: 3000 });
        this.router.navigate(['/patients', patient.id]);
      },
      error: (err) => {
        this.snackBar.open('Error creating patient', 'Close', { duration: 3000 });
        this.submitting = false;
      },
    });
  }
}
