/**
 * BYNOCS - i18n Service
 * Provides translation functionality using ngx-translate
 */

import { Injectable, signal, computed } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export type SupportedLanguage = 'en-US' | 'es-ES';

interface LanguageOption {
    code: SupportedLanguage;
    name: string;
    flag: string;
}

@Injectable({
    providedIn: 'root'
})
export class I18nService {
    private readonly STORAGE_KEY = 'bynocs_language';

    readonly supportedLanguages: LanguageOption[] = [
        { code: 'en-US', name: 'English', flag: '🇺🇸' },
        { code: 'es-ES', name: 'Español', flag: '🇪🇸' }
    ];

    private currentLangSignal = signal<SupportedLanguage>('en-US');

    readonly currentLanguage = this.currentLangSignal.asReadonly();
    readonly currentLanguageOption = computed(() =>
        this.supportedLanguages.find(l => l.code === this.currentLangSignal()) || this.supportedLanguages[0]
    );

    constructor(private translate: TranslateService) {
        // Set available languages
        this.translate.addLangs(this.supportedLanguages.map(l => l.code));
        this.translate.setDefaultLang('en-US');

        // Load saved language or use browser default
        const savedLang = this.loadFromStorage();
        const browserLang = navigator.language as SupportedLanguage;
        const initialLang = savedLang ||
            (this.isSupported(browserLang) ? browserLang : 'en-US');

        this.setLanguage(initialLang);
    }

    /**
     * Change the current language
     */
    setLanguage(lang: SupportedLanguage): void {
        if (!this.isSupported(lang)) {
            console.warn(`Language ${lang} not supported, falling back to en-US`);
            lang = 'en-US';
        }

        this.translate.use(lang);
        this.currentLangSignal.set(lang);
        this.saveToStorage(lang);
    }

    /**
     * Get translation for a key
     */
    instant(key: string, params?: Record<string, unknown>): string {
        return this.translate.instant(key, params);
    }

    /**
     * Check if a language is supported
     */
    isSupported(lang: string): lang is SupportedLanguage {
        return this.supportedLanguages.some(l => l.code === lang);
    }

    private loadFromStorage(): SupportedLanguage | null {
        try {
            const saved = localStorage.getItem(this.STORAGE_KEY);
            return saved && this.isSupported(saved) ? saved : null;
        } catch {
            return null;
        }
    }

    private saveToStorage(lang: SupportedLanguage): void {
        try {
            localStorage.setItem(this.STORAGE_KEY, lang);
        } catch {
            // localStorage not available
        }
    }
}
