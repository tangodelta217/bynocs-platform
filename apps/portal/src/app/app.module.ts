/**
 * BYNOCS Clone - Portal App Module
 * Root module with hash routing configuration
 */

import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { RouterModule } from '@angular/router';

import { AppComponent } from './app.component';
import { appRoutes } from './app.routes';
import { CoreModule } from './core/core.module';
import { LayoutModule } from './layout/layout.module';

@NgModule({
    declarations: [AppComponent],
    imports: [
        BrowserModule,
        BrowserAnimationsModule,
        HttpClientModule,
        RouterModule.forRoot(appRoutes, {
            useHash: true, // HashLocationStrategy - URLs like /#/Patient/...
            scrollPositionRestoration: 'enabled',
        }),
        CoreModule,
        LayoutModule,
    ],
    bootstrap: [AppComponent],
})
export class AppModule { }
