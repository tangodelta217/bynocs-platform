# C4 Architecture - BYNOCS Clone

## C4 Model Overview

```mermaid
graph TB
    subgraph Legend
        L1[System Context - Level 1]
        L2[Container - Level 2]
        L3[Component - Level 3]
    end
```

---

## Level 1: System Context

```mermaid
graph TB
    subgraph External Actors
        Consultant[👨‍⚕️ Consultor/Clínico<br/>Gestiona pacientes y diagnósticos]
        Patient[👤 Paciente<br/>Ejecuta terapias asignadas]
        Admin[👔 Admin Organización<br/>Gestiona licencias y usuarios]
    end
    
    subgraph BYNOCS Clone System
        System[🏥 BYNOCS Clone<br/>Plataforma de evaluación<br/>y terapia visual]
    end
    
    subgraph External Systems
        Email[📧 Email Service<br/>Notificaciones]
        Storage[☁️ Cloud Storage<br/>Reportes PDF]
    end
    
    Consultant -->|Gestiona pacientes,<br/>ejecuta diagnósticos,<br/>asigna terapias| System
    Patient -->|Ejecuta terapias,<br/>responde tests| System
    Admin -->|Gestiona licencias,<br/>usuarios, organización| System
    
    System -->|Envía notificaciones| Email
    System -->|Almacena exportaciones| Storage
```

---

## Level 2: Container Diagram

```mermaid
graph TB
    subgraph Clients
        Browser[🌐 Navegador Web<br/>Chrome recomendado<br/>WebGL required]
    end
    
    subgraph Frontend ["Frontend (SPA)"]
        Portal[📊 Portal Clínico<br/>Angular + Material<br/>HashLocationStrategy<br/>Port 4200]
        APShell[🎮 Activity Player Shell<br/>HTML + TypeScript<br/>Settings UI + Unity Loader<br/>Port 4300]
    end
    
    subgraph Games ["Games (Unity WebGL)"]
        DiagGames[🔬 Diagnostic Activities<br/>Unity WebGL Builds<br/>14 tests]
        TherapyGames[🎯 Therapy Games<br/>Unity WebGL Builds<br/>10 juegos dicópticos]
    end
    
    subgraph Backend ["Backend Services"]
        API[⚙️ API Server<br/>NestJS + TypeScript<br/>REST + WebSocket<br/>Port 3000]
        LicenseEngine[🔑 License Engine<br/>Transactional ledger<br/>Atomic operations]
        ReportEngine[📄 Report Engine<br/>HTML to PDF<br/>Export jobs]
    end
    
    subgraph Data ["Data Layer"]
        PG[(🗄️ PostgreSQL<br/>Clinical data<br/>Transactions)]
        Redis[(⚡ Redis<br/>Sessions<br/>Cache)]
        S3[(📦 S3/Minio<br/>PDF exports<br/>Assets)]
    end
    
    Browser --> Portal
    Browser --> APShell
    
    Portal -->|REST API<br/>JWT Auth| API
    APShell -->|postMessage| DiagGames
    APShell -->|postMessage| TherapyGames
    APShell -->|REST API<br/>Session Token| API
    DiagGames -.->|Results JSON| APShell
    TherapyGames -.->|Results JSON| APShell
    
    API --> LicenseEngine
    API --> ReportEngine
    API -->|TypeORM| PG
    API -->|ioredis| Redis
    ReportEngine -->|S3 SDK| S3
```

---

## Level 3: Component Diagram - API Server

```mermaid
graph TB
    subgraph API Server
        subgraph Auth Module
            AuthController[Auth Controller]
            AuthService[Auth Service]
            JWTStrategy[JWT Strategy]
            RBACGuard[RBAC Guard]
        end
        
        subgraph Patient Module
            PatientController[Patient Controller]
            PatientService[Patient Service]
            PatientRepository[Patient Repository]
        end
        
        subgraph Clinical Module
            ClinicalController[Clinical Controller]
            ClinicalService[Clinical Service]
            FindingsRepository[Findings Repository]
        end
        
        subgraph Diagnostics Module
            DiagController[Diagnostics Controller]
            DiagService[Diagnostics Service]
            QuestionnaireService[Questionnaire Service]
            TestRunService[TestRun Service]
            ResultService[Result Service]
        end
        
        subgraph Therapy Module
            TherapyController[Therapy Controller]
            TherapyService[Therapy Service]
            SessionService[Session Service]
        end
        
        subgraph License Module
            LicenseController[License Controller]
            LicenseService[License Service]
            WalletService[Wallet Service]
            TransactionService[Transaction Service]
        end
        
        subgraph Calibration Module
            CalibController[Calibration Controller]
            CalibService[Calibration Service]
        end
        
        subgraph Reports Module
            ReportController[Report Controller]
            ReportService[Report Service]
            PDFGenerator[PDF Generator]
            ExportJobService[Export Job Service]
        end
    end
    
    AuthController --> AuthService
    AuthService --> JWTStrategy
    
    PatientController --> PatientService
    PatientService --> PatientRepository
    
    DiagController --> DiagService
    DiagService --> QuestionnaireService
    DiagService --> TestRunService
    DiagService --> ResultService
    DiagService --> LicenseService
    
    TherapyController --> TherapyService
    TherapyService --> SessionService
    
    LicenseController --> LicenseService
    LicenseService --> WalletService
    LicenseService --> TransactionService
    
    ReportController --> ReportService
    ReportService --> PDFGenerator
    ReportService --> ExportJobService
```

---

## Level 3: Component Diagram - Activity Player Shell

```mermaid
graph TB
    subgraph Activity Player Shell
        subgraph UI Layer
            SettingsScreen[Settings Screen<br/>Dynamic form from schema]
            InstructionsScreen[Instructions Screen<br/>Pre-activity prompts]
            AlignmentScreen[Alignment Check<br/>Eye level adjustment]
            ResultsModal[Results Modal<br/>Post-activity summary]
            HelpPage[Help Page<br/>Accordion by activity]
        end
        
        subgraph Core Layer
            ActivityEngine[Activity Engine<br/>Lifecycle management]
            ConfigLoader[Config Loader<br/>Fetch settings schema]
            SessionManager[Session Manager<br/>Token, state]
            CalibrationAdapter[Calibration Adapter<br/>px↔cm, colors]
        end
        
        subgraph Bridge Layer
            UnityBridge[Unity Bridge<br/>postMessage API]
            ResultUploader[Result Uploader<br/>POST to API]
        end
        
        subgraph Unity WebGL
            UnityCanvas[Unity Canvas<br/>WebGL context]
            GameController[Game Controller<br/>C# scripts]
        end
    end
    
    SettingsScreen --> ActivityEngine
    ActivityEngine --> ConfigLoader
    ActivityEngine --> SessionManager
    ActivityEngine --> CalibrationAdapter
    ActivityEngine --> UnityBridge
    
    UnityBridge --> UnityCanvas
    UnityCanvas --> GameController
    GameController -.->|onComplete| UnityBridge
    UnityBridge --> ResultUploader
    ResultUploader --> ResultsModal
```

---

## Level 3: Component Diagram - Portal Clínico

```mermaid
graph TB
    subgraph Portal Angular
        subgraph Shared
            HeaderComp[Header Component<br/>Balance, Calibrate, Menu]
            SidebarComp[Sidebar Component<br/>Navigation]
            LayoutComp[Layout Component<br/>Shell]
        end
        
        subgraph Patient Module
            PatientListPage[Patient List Page]
            PatientDetailPage[Patient Detail Page]
            InformationTab[Information Tab]
            ClinicalTab[Clinical Findings Tab]
            DiagnosticsTab[Diagnostics Tab]
            TherapyTab[Therapy Tab]
            ReportsTab[Reports Tab]
        end
        
        subgraph Calibration Module
            CalibrationPage[Calibration Page]
            DimensionComp[Dimension Calibration]
            ColourComp[Colour Calibration]
        end
        
        subgraph Services
            AuthService[Auth Service<br/>JWT, interceptor]
            PatientService[Patient Service<br/>API client]
            DiagService[Diagnostics Service]
            TherapyService[Therapy Service]
            LicenseService[License Service]
            CalibService[Calibration Service]
            ReportService[Report Service]
        end
        
        subgraph Guards
            AuthGuard[Auth Guard]
            RoleGuard[Role Guard]
        end
    end
    
    LayoutComp --> HeaderComp
    LayoutComp --> SidebarComp
    
    PatientDetailPage --> InformationTab
    PatientDetailPage --> ClinicalTab
    PatientDetailPage --> DiagnosticsTab
    PatientDetailPage --> TherapyTab
    PatientDetailPage --> ReportsTab
    
    DiagnosticsTab --> DiagService
    DiagService --> LicenseService
    
    CalibrationPage --> DimensionComp
    CalibrationPage --> ColourComp
```

---

## Deployment View

```mermaid
graph TB
    subgraph Production
        subgraph CDN
            PortalStatic[Portal Static<br/>Angular build]
            APStatic[Activity Player<br/>Static + Unity builds]
        end
        
        subgraph Kubernetes
            APIService[API Service<br/>3 replicas]
            WorkerService[Worker Service<br/>Report jobs]
        end
        
        subgraph Managed Services
            PGDB[(PostgreSQL<br/>RDS/CloudSQL)]
            RedisCache[(Redis<br/>ElastiCache)]
            S3Bucket[(S3 Bucket<br/>Exports)]
        end
    end
    
    CDN --> APIService
    APIService --> PGDB
    APIService --> RedisCache
    WorkerService --> PGDB
    WorkerService --> S3Bucket
```

---

## Data Flow: Diagnostic Test Execution

```mermaid
sequenceDiagram
    participant C as Consultor
    participant P as Portal
    participant API as API Server
    participant L as License Engine
    participant AP as Activity Player
    participant U as Unity WebGL
    participant DB as PostgreSQL
    
    C->>P: Click "Start BYNOCS Lite"
    P->>API: POST /diagnostics/package
    API->>L: consumeForPackage(orgId, 'lite', runId)
    L->>DB: BEGIN TRANSACTION
    L->>DB: UPDATE wallet SET balance = balance - 1
    L->>DB: INSERT INTO transactions
    L->>DB: COMMIT
    L-->>API: { transactionId, runId }
    API-->>P: { runId, sessionToken }
    
    P->>AP: Open /gameframework?activityId=heterophoria&token=...
    AP->>API: GET /activities/heterophoria/settings
    API-->>AP: { settingsSchema }
    AP->>AP: Render Settings Screen
    
    C->>AP: Configure & Click Start
    AP->>U: postMessage({ type: 'start', settings })
    U->>U: Execute diagnostic test
    
    Note over U: User interaction...
    
    U->>AP: postMessage({ type: 'complete', result })
    AP->>API: POST /diagnostics/test/:testId/result
    API->>DB: INSERT INTO diagnostic_results
    API-->>AP: { success: true }
    AP->>AP: Show Results Modal
    
    C->>P: View Reports
    P->>API: GET /reports/:patientId/diagnostic
    API->>DB: SELECT results
    API-->>P: { report }
```
