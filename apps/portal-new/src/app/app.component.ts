/**
 * BYNOCS Portal - App Component
 */

import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <mat-toolbar color="primary" class="app-toolbar">
      <button mat-icon-button routerLink="/">
        <mat-icon>visibility</mat-icon>
      </button>
      <span class="brand" routerLink="/">BYNOCS Portal</span>
      <span class="spacer"></span>
      <button mat-button routerLink="/patients">
        <mat-icon>people</mat-icon>
        Patients
      </button>
    </mat-toolbar>

    <main class="main-content">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    .app-toolbar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
    }

    .brand {
      font-weight: 500;
      margin-left: 8px;
      cursor: pointer;
    }

    .spacer {
      flex: 1;
    }

    .main-content {
      margin-top: 64px;
      min-height: calc(100vh - 64px);
      background: #f5f5f5;
    }
  `],
})
export class AppComponent { }
