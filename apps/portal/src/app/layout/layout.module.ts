/**
 * BYNOCS Clone - Layout Module
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

// Material
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';

// Transloco
import { TranslocoModule } from '@ngneat/transloco';

// Components
import { LayoutComponent } from './layout.component';
import { HeaderComponent } from './header/header.component';
import { SidebarComponent } from './sidebar/sidebar.component';

@NgModule({
    declarations: [
        LayoutComponent,
        HeaderComponent,
        SidebarComponent,
    ],
    imports: [
        CommonModule,
        RouterModule,
        TranslocoModule,
        // Material
        MatToolbarModule,
        MatButtonModule,
        MatIconModule,
        MatMenuModule,
        MatDividerModule,
    ],
    exports: [LayoutComponent],
})
export class LayoutModule { }
