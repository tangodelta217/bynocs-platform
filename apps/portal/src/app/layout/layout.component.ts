/**
 * BYNOCS Clone - Layout Component
 * Main layout with header, sidebar, and content area
 */

import { Component } from '@angular/core';

@Component({
    selector: 'app-layout',
    template: `
    <div class="app-container">
      <app-header></app-header>
      <div class="main-content">
        <app-sidebar></app-sidebar>
        <main class="content-area">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
    styles: [`
    .app-container {
      display: flex;
      flex-direction: column;
      height: 100vh;
      background-color: var(--bg-primary);
    }
    
    .main-content {
      display: flex;
      flex: 1;
      overflow: hidden;
    }
    
    .content-area {
      flex: 1;
      padding: 24px;
      overflow-y: auto;
      background-color: var(--bg-secondary);
    }
  `],
})
export class LayoutComponent { }
