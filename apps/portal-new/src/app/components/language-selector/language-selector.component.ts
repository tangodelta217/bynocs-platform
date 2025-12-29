/**
 * BYNOCS - Language Selector Component
 * Dropdown to switch between languages
 */

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { I18nService, SupportedLanguage } from '../../services/i18n.service';

@Component({
    selector: 'app-language-selector',
    standalone: true,
    imports: [CommonModule],
    template: `
        <div class="language-selector">
            <button class="lang-button" (click)="toggleDropdown()">
                <span class="flag">{{ i18n.currentLanguageOption().flag }}</span>
                <span class="code">{{ i18n.currentLanguageOption().code.split('-')[0].toUpperCase() }}</span>
                <span class="arrow">▼</span>
            </button>
            
            <div class="dropdown" *ngIf="isOpen">
                <button 
                    *ngFor="let lang of i18n.supportedLanguages"
                    class="lang-option"
                    [class.active]="lang.code === i18n.currentLanguage()"
                    (click)="selectLanguage(lang.code)"
                >
                    <span class="flag">{{ lang.flag }}</span>
                    <span class="name">{{ lang.name }}</span>
                </button>
            </div>
        </div>
    `,
    styles: [`
        .language-selector {
            position: relative;
        }

        .lang-button {
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 8px 12px;
            background: #f0f0f0;
            border: 1px solid #ccc;
            border-radius: 8px;
            color: #333;
            cursor: pointer;
            font-size: 14px;
            transition: background 0.2s;
        }

        .lang-button:hover {
            background: #e0e0e0;
        }

        .flag {
            font-size: 16px;
        }

        .arrow {
            font-size: 10px;
            opacity: 0.7;
        }

        .dropdown {
            position: absolute;
            top: 100%;
            right: 0;
            margin-top: 4px;
            background: #1a1a2e;
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 8px;
            overflow: hidden;
            min-width: 140px;
            z-index: 1000;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        }

        .lang-option {
            display: flex;
            align-items: center;
            gap: 10px;
            width: 100%;
            padding: 10px 14px;
            background: transparent;
            border: none;
            color: #fff;
            cursor: pointer;
            font-size: 14px;
            text-align: left;
            transition: background 0.2s;
        }

        .lang-option:hover {
            background: rgba(255, 255, 255, 0.1);
        }

        .lang-option.active {
            background: rgba(78, 205, 196, 0.2);
        }

        .name {
            flex: 1;
        }
    `]
})
export class LanguageSelectorComponent {
    isOpen = false;

    constructor(public i18n: I18nService) { }

    toggleDropdown(): void {
        this.isOpen = !this.isOpen;
    }

    selectLanguage(lang: SupportedLanguage): void {
        this.i18n.setLanguage(lang);
        this.isOpen = false;
    }
}
