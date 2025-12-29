# C4 i18n Delta - Adiciones para Internacionalización

> Este documento describe las **adiciones** a los diagramas C4 base para soportar i18n/l10n multi-idioma.

---

## Delta C4 Context

```mermaid
graph TB
    subgraph Nuevos Actores
        Translator[📝 Content Manager<br/>Traductor]
    end
    
    subgraph Nuevos Sistemas Externos
        TMS[🌐 TMS<br/>Crowdin/Lokalise<br/>Translation Management]
    end
    
    subgraph BYNOCS Clone
        Platform[🏥 BYNOCS Clone]
    end
    
    Translator -->|Gestiona traducciones| TMS
    TMS -->|Sync keys/translations| Platform
    Platform -->|Consume locale bundles| CDN
```

**Flechas nuevas:**
- `Translator → TMS` (gestiona traducciones, revisiones)
- `TMS ↔ CI/CD Pipeline` (sync de keys y pull de traducciones)
- `Platform → CDN i18n` (consume bundles localizados)

---

## Delta C4 Container

```mermaid
graph TB
    subgraph Nuevos Contenedores
        I18nBundles[(📦 I18n Bundles<br/>S3/Blob Storage)]
        I18nCDN[🌐 I18n CDN<br/>CloudFront/Fastly<br/>/i18n/*]
        LocaleSync[⚙️ Locale Sync Job<br/>CI/CD Pipeline]
        TMS_Ext[🌐 TMS<br/>External SaaS]
    end
    
    subgraph Existentes Actualizados
        Portal[Portal Angular]
        APShell[Activity Player Shell]
        UnityWGL[Unity WebGL]
        API[API NestJS]
        PG[(PostgreSQL)]
    end
    
    %% Nuevas conexiones
    Portal -->|GET bundles| I18nCDN
    APShell -->|GET bundles| I18nCDN
    UnityWGL -.->|GET tables (si remote)| I18nCDN
    
    LocaleSync -->|Push keys| TMS_Ext
    LocaleSync -->|Pull translations| TMS_Ext
    LocaleSync -->|Publish| I18nBundles
    I18nBundles --> I18nCDN
    
    Portal -->|Accept-Language| API
    APShell -->|SET_LOCALE| UnityWGL
    
    API -->|Read/Write locale prefs| PG
```

**Conexiones nuevas:**
| Origen | Destino | Descripción |
|--------|---------|-------------|
| Portal | I18n CDN | GET `/i18n/portal/{locale}/v1.2.3.json` |
| Player | I18n CDN | GET `/i18n/player/{locale}/v1.2.3.json` |
| Unity | I18n CDN | GET tables (si usa Addressables remote) |
| Locale Sync | TMS | Push keys / Pull translations |
| Locale Sync | S3 | Publish bundles |
| Portal/API | DB | Persist `user.preferredLocale`, `tenant.defaultLocale` |

---

## Delta C4 Component - Portal Angular

```mermaid
graph TB
    subgraph Nuevos Componentes i18n
        LocaleResolver[LocaleResolverService<br/>Prioridad: user→tenant→browser]
        I18nService[I18nService<br/>Transloco wrapper]
        IntlFormatting[IntlFormattingService<br/>Fechas, números]
        LangSwitcher[LanguageSwitcherComponent<br/>UI selector]
        TranslationLoader[TranslationLoader<br/>Lazy load CDN]
    end
    
    subgraph Componentes Existentes
        AppComponent[App Component]
        HttpInterceptor[HTTP Interceptor]
        PatientModule[Patient Module]
    end
    
    AppComponent --> LocaleResolver
    LocaleResolver --> I18nService
    I18nService --> TranslationLoader
    TranslationLoader -->|CDN| ExternalCDN
    
    PatientModule --> I18nService
    PatientModule --> IntlFormatting
    
    HttpInterceptor -->|Accept-Language| API
    
    LangSwitcher --> LocaleResolver
    LangSwitcher --> API
```

---

## Delta C4 Component - Activity Player

```mermaid
graph TB
    subgraph Nuevos Componentes i18n
        PlayerLocaleController[PlayerLocaleController<br/>Resuelve locale de token/URL]
        PlayerI18n[PlayerI18nService<br/>Traducciones del Player]
        LocaleBridge[LocaleBridge<br/>SET_LOCALE → Unity]
    end
    
    subgraph Existentes
        ActivityEngine[Activity Engine]
        UnityBridge[Unity Bridge]
        SettingsScreen[Settings Screen]
    end
    
    ActivityEngine --> PlayerLocaleController
    PlayerLocaleController --> PlayerI18n
    PlayerLocaleController --> LocaleBridge
    LocaleBridge --> UnityBridge
    
    SettingsScreen --> PlayerI18n
```

---

## Delta C4 Component - API NestJS

```mermaid
graph TB
    subgraph Nuevos Componentes i18n
        LocaleMiddleware[LocaleMiddleware<br/>Parse Accept-Language]
        UserPrefsController[UserPreferences<br/>GET/PUT locale]
        TenantSettingsController[TenantSettings<br/>defaultLocale, enabledLocales]
        I18nModule[I18nModule<br/>Server-side rendering]
        ReportTemplateResolver[ReportTemplateResolver<br/>Templates por locale]
    end
    
    subgraph Existentes
        AuthModule[Auth Module]
        ReportsModule[Reports Module]
    end
    
    LocaleMiddleware --> AuthModule
    UserPrefsController --> DB
    TenantSettingsController --> DB
    ReportsModule --> ReportTemplateResolver
    ReportTemplateResolver --> I18nModule
```

---

## Delta C4 Component - Unity

```mermaid
graph TB
    subgraph Nuevos Componentes i18n
        LocalizationBootstrapper[LocalizationBootstrapper<br/>SetLocale desde JS]
        StringTables[String Tables<br/>Unity Localization]
        FontManager[FontManager<br/>Fuentes con diacríticos]
    end
    
    subgraph Existentes
        GameController[Game Controller]
        UIManager[UI Manager]
    end
    
    GameController --> LocalizationBootstrapper
    LocalizationBootstrapper --> StringTables
    UIManager --> StringTables
    UIManager --> FontManager
```

---

## Delta Deployment

```mermaid
graph TB
    subgraph CDN
        PortalCDN["/portal/*"]
        PlayerCDN["/player/*"]
        I18nCDN["/i18n/*<br/>🆕 Bundles por locale"]
    end
    
    subgraph CI/CD
        LocaleSyncJob[Locale Sync Job<br/>🆕 Extract → TMS → Publish]
    end
    
    subgraph External
        TMS[TMS SaaS<br/>Crowdin/Lokalise]
    end
    
    subgraph Storage
        S3_I18n[S3 i18n-bundles<br/>🆕]
    end
    
    LocaleSyncJob --> TMS
    LocaleSyncJob --> S3_I18n
    S3_I18n --> I18nCDN
```

---

## Delta Data Flow - Secuencia i18n

```mermaid
sequenceDiagram
    participant U as Usuario
    participant P as Portal
    participant CDN as CDN i18n
    participant API as API
    participant AP as Activity Player
    participant Unity as Unity WebGL
    participant DB as PostgreSQL
    
    Note over U,DB: === LOGIN / LOAD ===
    U->>P: Access Portal
    P->>P: LocaleResolver.resolve()
    P->>CDN: GET /i18n/portal/es-ES/v1.2.3.json
    CDN-->>P: Translation bundle
    P->>API: Request (Accept-Language: es-ES)
    
    Note over U,DB: === SAVE PREFERENCE ===
    U->>P: Change language to EN
    P->>API: PUT /me/preferences {locale: 'en-US'}
    API->>DB: UPDATE users SET preferred_locale = 'en-US'
    P->>CDN: GET /i18n/portal/en-US/v1.2.3.json
    
    Note over U,DB: === LAUNCH ACTIVITY ===
    U->>P: Start Diagnostic
    P->>AP: Open /gameframework?lang=en-US&sessionId=xyz
    AP->>CDN: GET /i18n/player/en-US/v1.2.3.json
    AP->>Unity: postMessage({type:'SET_LOCALE', locale:'en-US'})
    Unity->>Unity: LocalizationSettings.SetLocale('en-US')
    Unity-->>AP: postMessage({type:'LOCALE_READY'})
    
    Note over U,DB: === SAVE RESULTS ===
    Unity->>AP: Results JSON
    AP->>API: POST /results {result, locale_used: 'en-US'}
    API->>DB: INSERT (locale_used = 'en-US')
```

---

## Resumen de Cambios C4

| Diagrama | Elementos Añadidos |
|----------|-------------------|
| Context | Translator actor, TMS system |
| Container | I18n Bundles, I18n CDN, Locale Sync Job |
| Component Portal | LocaleResolver, I18nService, TranslationLoader, LanguageSwitcher |
| Component Player | PlayerLocaleController, LocaleBridge |
| Component API | LocaleMiddleware, UserPrefs, TenantSettings, ReportTemplateResolver |
| Component Unity | LocalizationBootstrapper, StringTables, FontManager |
| Deployment | S3 i18n-bundles, CDN /i18n/*, Locale Sync Job |
| Data Flow | Locale resolution, bundle loading, SET_LOCALE handshake |
