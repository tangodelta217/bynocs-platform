/**
 * BYNOCS Clone - Header Component
 * Top navigation bar with logo, balance, calibrate, and user menu
 */

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

import { AuthService } from '../core/services/auth.service';
import { LicenseService } from '../core/services/license.service';
import { LocaleService } from '../core/services/locale.service';

@Component({
    selector: 'app-header',
    template: `
    <header class="header">
      <div class="header-left">
        <div class="logo">
          <img src="assets/images/logo.svg" alt="BYNOCS" height="32" />
        </div>
      </div>
      
      <div class="header-center">
        <!-- Optional: Breadcrumb or title -->
      </div>
      
      <div class="header-right">
        <!-- Balance Licenses -->
        <button mat-stroked-button class="balance-btn" (click)="onBalanceClick()">
          <mat-icon>account_balance_wallet</mat-icon>
          <span>{{ 'portal.header.balanceLicenses' | transloco }}</span>
          <span class="balance-count">{{ licenseBalance$ | async }}</span>
        </button>
        
        <!-- Calibrate -->
        <button mat-stroked-button class="calibrate-btn" routerLink="/Calibrate">
          <mat-icon>settings</mat-icon>
          <span>{{ 'portal.header.calibrate' | transloco }}</span>
        </button>
        
        <!-- Language Switcher -->
        <button mat-icon-button [matMenuTriggerFor]="langMenu" *ngIf="showLanguageSwitcher">
          <mat-icon>language</mat-icon>
        </button>
        <mat-menu #langMenu="matMenu">
          <button mat-menu-item *ngFor="let locale of availableLocales" 
                  (click)="switchLanguage(locale.code)">
            {{ locale.name }}
          </button>
        </mat-menu>
        
        <!-- User Menu -->
        <button mat-icon-button [matMenuTriggerFor]="userMenu" class="user-menu-btn">
          <mat-icon>account_circle</mat-icon>
        </button>
        <mat-menu #userMenu="matMenu">
          <button mat-menu-item routerLink="/Profile">
            <mat-icon>person</mat-icon>
            <span>{{ 'portal.header.userMenu.profile' | transloco }}</span>
          </button>
          <button mat-menu-item routerLink="/Profile/Questionnaire">
            <mat-icon>assignment</mat-icon>
            <span>{{ 'portal.header.userMenu.questionnaire' | transloco }}</span>
          </button>
          <button mat-menu-item (click)="openIFU()">
            <mat-icon>menu_book</mat-icon>
            <span>{{ 'portal.header.userMenu.ifu' | transloco }}</span>
          </button>
          <mat-divider></mat-divider>
          <button mat-menu-item routerLink="/Profile/ChangePassword">
            <mat-icon>lock</mat-icon>
            <span>{{ 'portal.header.userMenu.changePassword' | transloco }}</span>
          </button>
          <button mat-menu-item (click)="logout()">
            <mat-icon>logout</mat-icon>
            <span>{{ 'portal.header.userMenu.logout' | transloco }}</span>
          </button>
        </mat-menu>
      </div>
    </header>
  `,
    styles: [`
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 64px;
      padding: 0 24px;
      background: var(--surface-primary);
      border-bottom: 1px solid var(--border-light);
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }
    
    .header-left {
      display: flex;
      align-items: center;
    }
    
    .logo img {
      height: 32px;
    }
    
    .header-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    
    .balance-btn, .calibrate-btn {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    .balance-count {
      background: var(--primary-color);
      color: white;
      padding: 2px 8px;
      border-radius: 12px;
      font-weight: 500;
      font-size: 12px;
    }
    
    .user-menu-btn {
      margin-left: 8px;
    }
  `],
})
export class HeaderComponent implements OnInit {
    licenseBalance$!: Observable<number>;
    showLanguageSwitcher = true;
    availableLocales = [
        { code: 'en-US', name: 'English' },
        { code: 'es-ES', name: 'Español' },
        { code: 'fr-FR', name: 'Français' },
        { code: 'de-DE', name: 'Deutsch' },
    ];

    constructor(
        private authService: AuthService,
        private licenseService: LicenseService,
        private localeService: LocaleService,
        private router: Router,
    ) { }

    ngOnInit() {
        this.licenseBalance$ = this.licenseService.getBalance();
    }

    onBalanceClick() {
        // Open license balance modal or page
    }

    switchLanguage(locale: string) {
        this.localeService.setLocale(locale);
    }

    openIFU() {
        window.open('/assets/docs/ifu.pdf', '_blank');
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }
}
