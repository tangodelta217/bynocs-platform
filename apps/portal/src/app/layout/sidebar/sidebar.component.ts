/**
 * BYNOCS Clone - Sidebar Component
 * Navigation sidebar with patient menu
 */

import { Component } from '@angular/core';

interface NavItem {
    icon: string;
    label: string;
    route: string;
    children?: NavItem[];
}

@Component({
    selector: 'app-sidebar',
    template: `
    <aside class="sidebar">
      <nav class="sidebar-nav">
        <div class="nav-section" *ngFor="let section of navItems">
          <a 
            [routerLink]="section.route" 
            routerLinkActive="active"
            class="nav-item"
          >
            <mat-icon>{{ section.icon }}</mat-icon>
            <span class="nav-label">{{ section.label | transloco }}</span>
          </a>
          
          <div class="nav-children" *ngIf="section.children">
            <a 
              *ngFor="let child of section.children"
              [routerLink]="child.route" 
              routerLinkActive="active"
              class="nav-item nav-child"
            >
              <mat-icon>{{ child.icon }}</mat-icon>
              <span class="nav-label">{{ child.label | transloco }}</span>
            </a>
          </div>
        </div>
      </nav>
      
      <div class="sidebar-footer">
        <div class="version">v1.0.0</div>
      </div>
    </aside>
  `,
    styles: [`
    .sidebar {
      width: 240px;
      min-width: 240px;
      height: 100%;
      background: var(--surface-primary);
      border-right: 1px solid var(--border-light);
      display: flex;
      flex-direction: column;
    }
    
    .sidebar-nav {
      flex: 1;
      padding: 16px 0;
      overflow-y: auto;
    }
    
    .nav-section {
      margin-bottom: 8px;
    }
    
    .nav-item {
      display: flex;
      align-items: center;
      padding: 12px 24px;
      color: var(--text-secondary);
      text-decoration: none;
      transition: all 0.2s ease;
      cursor: pointer;
    }
    
    .nav-item:hover {
      background: var(--hover-bg);
      color: var(--text-primary);
    }
    
    .nav-item.active {
      background: var(--primary-light);
      color: var(--primary-color);
      border-right: 3px solid var(--primary-color);
    }
    
    .nav-item mat-icon {
      margin-right: 12px;
      font-size: 20px;
      width: 20px;
      height: 20px;
    }
    
    .nav-label {
      font-size: 14px;
      font-weight: 500;
    }
    
    .nav-child {
      padding-left: 56px;
    }
    
    .sidebar-footer {
      padding: 16px 24px;
      border-top: 1px solid var(--border-light);
    }
    
    .version {
      font-size: 12px;
      color: var(--text-tertiary);
    }
  `],
})
export class SidebarComponent {
    navItems: NavItem[] = [
        {
            icon: 'people',
            label: 'portal.patients.title',
            route: '/Patient',
            children: [
                {
                    icon: 'list',
                    label: 'portal.patients.viewAll',
                    route: '/Patient/ViewAllPatients',
                },
                {
                    icon: 'person_add',
                    label: 'portal.patients.create',
                    route: '/Patient/Create',
                },
            ],
        },
    ];
}
