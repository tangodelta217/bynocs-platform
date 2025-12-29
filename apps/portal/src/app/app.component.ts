import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [RouterOutlet, RouterLink, MatToolbarModule, MatButtonModule, MatIconModule],
    template: `
    <div class="app-container">
      <!-- Header -->
      <mat-toolbar color="primary" class="header">
        <div class="logo">
          <span class="logo-text">BYNOCS Clone</span>
        </div>
        
        <span class="spacer"></span>
        
        <nav class="nav-links">
          <a mat-button routerLink="/patients">
            <mat-icon>people</mat-icon>
            Patients
          </a>
          <a mat-button routerLink="/calibration">
            <mat-icon>tune</mat-icon>
            Calibrate
          </a>
        </nav>
        
        <button mat-icon-button>
          <mat-icon>account_circle</mat-icon>
        </button>
      </mat-toolbar>
      
      <!-- Main Content -->
      <main class="main-content">
        <router-outlet />
      </main>
    </div>
  `,
    styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    
    .header {
      position: sticky;
      top: 0;
      z-index: 100;
    }
    
    .logo {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    
    .logo-text {
      font-weight: 600;
      font-size: 1.25rem;
    }
    
    .spacer {
      flex: 1;
    }
    
    .nav-links {
      display: flex;
      gap: 0.5rem;
    }
    
    .nav-links a {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }
    
    .main-content {
      flex: 1;
      padding: 1.5rem;
    }
  `]
})
export class AppComponent {
    title = 'BYNOCS Clone';
}
