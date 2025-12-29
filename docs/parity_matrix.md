# Feature Parity Matrix - BYNOCS Clone

> **Objetivo**: Inventario completo de cada pantalla, prueba diagnóstica y juego con inputs, outputs, settings, teclas, reglas de scoring y referencias.
> **Gate**: Cobertura 100% - No se avanza sin inventario completo.

---

## Leyenda

| Símbolo | Significado |
|---------|-------------|
| 🔵 | Portal Clínico |
| 🔬 | Diagnóstico |
| 🎮 | Terapia/Juego |
| 📊 | Reporte |
| ⚙️ | Calibración |
| 🔑 | Licencias |
| ❓ | Ayuda |

---

## 1. Portal Clínico (🔵)

### 1.1 Navegación Global

| ID | Feature | Ruta | Acciones | Elementos UI | Referencia |
|----|---------|------|----------|--------------|------------|
| P-001 | Header Global | `/#/*` | - | Logo BYNOCS, Balance Licenses (contador), Calibrate (botón), User Menu (hamburger) | Video2-0:15 |
| P-002 | User Menu | Dropdown header | Click hamburger | Profile, Diagnostics Questionnaire, Instruction For Use (IFU), Change Password, Log Out | PDF-p215 |
| P-003 | IFU Document | PDF viewer | View/Download | PDF: BYNOCS_01_IFU_EN-1118, Product Ref: BYNOCS 001, SW 1.1.18 | Video2 |

### 1.2 Gestión de Pacientes

| ID | Feature | Ruta | Acciones | Campos/Settings | Validaciones | Referencia |
|----|---------|------|----------|-----------------|--------------|------------|
| P-010 | Patient List | `/#/Patient/ViewAllPatients` | Ver, Filtrar, Seleccionar, Crear | Tabla: Name, Last Diagnostic, Last Therapy, Status, Actions | - | PDF-p1-4, Video2-0:30 |
| P-011 | Patient Create | Modal/Page | Crear paciente | firstName, lastName, DOB, gender, contact (address, country, state, city, phone, email), primaryConsultant | Required fields | PDF-p1 |
| P-012 | Patient Detail | `/#/Patient/Treatment/:id` | Navegar tabs | Tabs: Information, Clinical Findings, Diagnostics, Therapy, Reports | - | Video2-0:45 |

### 1.3 Tab: Information

| ID | Feature | Ruta | Acciones | Campos | Validaciones | Referencia |
|----|---------|------|----------|--------|--------------|------------|
| P-020 | Information Tab | `.../Information` | View, Edit, Update | Demographics, Contact, Status (Active/Inactive), Primary Consultant, Assign to Bynocs Optom | - | PDF-p1 |
| P-021 | Reset Password | Button | Reset patient password | - | Confirmation | Video2 |

### 1.4 Tab: Clinical Findings

| ID | Feature | Ruta | Acciones | Campos | Validaciones | Referencia |
|----|---------|------|----------|--------|--------------|------------|
| P-030 | Clinical Findings | `.../ClinicalFindings` | View, Edit, Update | IPD (mm), Correction Type (glasses/contact/unaided), Category/Characteristics | Numeric ranges | PDF-p2 |
| P-031 | Refraction Distance | Sub-section | Edit | Right/Left: SPH, CYL, AXIS, ADD | Numeric, AXIS 0-180 | PDF-p2 |
| P-032 | Refraction Near | Sub-section | Edit | Right/Left: SPH, CYL, AXIS, ADD | Numeric | PDF-p2 |
| P-033 | Visual Acuity Distance | Sub-section | Edit | Right/Left: 6/x or logMAR | Format validation | PDF-p2 |
| P-034 | Visual Acuity Near | Sub-section | Edit | Right/Left: notation | Format validation | PDF-p2 |
| P-035 | Diagnosis Text | Sub-section | Edit | Right/Left: free text | - | PDF-p2 |
| P-036 | Sign-offs | Sub-section | Mark | Checked By, Verified By, Timestamp | User selection | PDF-p2 |

### 1.5 Tab: Diagnostics

| ID | Feature | Ruta | Acciones | Elementos | Estados | Referencia |
|----|---------|------|----------|-----------|---------|------------|
| P-040 | Questionnaire Accordion | `.../Diagnostics` | Expand, Complete | Preguntas Likert: dolor cabeza, fatiga visual, lectura, visión borrosa | Saved/Not saved | PDF-p119 |
| P-041 | BYNOCS Lite Card | `.../Diagnostics` | Start (1 License) | 4 tests: Heterophoria, Accommodation, Vergence Div, Vergence Conv | Pending, In Progress, Done, Last Date | Video2-1:20 |
| P-042 | BYNOCS Comprehensive Card | `.../Diagnostics` | Start (2 Licenses) | Lite + 7 tests: W4DT, Visual Functions, Color Vision, Stereopsis, Eye Movements (2), Visual Memory, Aniseikonia, EOM | Same states | Video2-1:30 |
| P-043 | Individual Test Button | Grid dentro de card | Start test | Opens Activity Player | Processing spinner | Video2 |

### 1.6 Tab: Therapy

| ID | Feature | Ruta | Acciones | Elementos | Referencia |
|----|---------|------|----------|-----------|------------|
| P-050 | Therapy Tab | `.../Therapy` | View activities | Activity cards, Suggested sessions, Completed sessions, Last played | Video2 |
| P-051 | Activity Catalog | Grid | Select, Assign | Game cards con thumbnail, nombre, descripción | PDF-p81 |
| P-052 | License Manager | Panel | Assign/Revoke | Available Licenses, Assign New Licenses, Revoke Licenses, Done button | Video2 |

### 1.7 Tab: Reports

| ID | Feature | Ruta | Acciones | Elementos | Referencia |
|----|---------|------|----------|-----------|------------|
| P-060 | Diagnostic Report | `.../Reports` | View, Export | Visual Acuity table, Asthenopia Score, Test sections | PDF-p126-137 |
| P-061 | Visual Acuity Table | Section | View | Distance/Near x Right/Left: SPH, CYL, AXIS, VA | PDF-p126 |
| P-062 | Asthenopia Score | Section | View | Score numérico o "Not Available" | PDF-p126 |
| P-063 | Test Result Sections | List | View | Por cada test: resultados o "Activity not completed" | PDF-p126 |
| P-064 | Therapeutic Report | Sub-tab | View | Por juego: lazy eye, play time, logMAR, targets, correct/incorrect | PDF-p137 |
| P-065 | Export Button | Action | Download PDF | Genera PDF server-side | Video2 |
| P-066 | View All | Action | Expand | Muestra todos los resultados | Video2 |

---

## 2. Calibración Global (⚙️)

| ID | Feature | Ruta | Acciones | Settings | Referencia |
|----|---------|------|----------|----------|------------|
| C-001 | Calibration Page | `/#/Calibration` | Configure | Dimension + Colour sections | PDF-p216-223 |
| C-002 | Dimension Calibration | Section | Adjust box, Select notation | Box to 5cm x 5cm (arrows +/-), VA notation: 6/6 or 20/20 | PDF-p216 |
| C-003 | Colour Calibration | Section | Select/Adjust | Manual or hex codes, Left eye color, Right eye color | PDF-p218 |
| C-004 | Intensity Sliders | Sub-section | Adjust | Left 0-255, Right 0-255 | PDF-p220 |
| C-005 | 2-Step Procedure | Instructions | Follow | Step 1: Close one eye, hide color. Step 2: Both eyes, equalize brightness | PDF-p221 |

---

## 3. Pruebas Diagnósticas (🔬)

### 3.1 BYNOCS Lite

| ID | Test | Settings | Teclas | Métricas Output | Referencia |
|----|------|----------|--------|-----------------|------------|
| D-001 | Heterophoria/Tropia | Viewing Distance (cm), Fixating Eye (L/R/Both alt), Target Size (Std/Large) | ←→↑↓ (mover), X (rotar X), Y (rotar Y), Enter (submit), D (detalle) | Horizontal deg/diopt, Vertical deg/diopt, Cyclo deg/diopt, por ojo fijador, referencia normal | PDF-p164-179 |
| D-002 | Accommodation Functions | Eye Selection, Flipper Level, Initial Lens (+/-), #Targets, Mode (Time/Cycles), Cycles, Target Size, Viewing Distance | ↑↓←→ (Landolt C direction), Align box: ↑↓+Enter | Flipper level, Avg response time, Avg cycles/min, Viewing distance, Corrective cycles/min, Accuracy | PDF-p22-25 |
| D-003 | Fusional Vergence (Divergence) | Test Distance (cm), Max Divergence (D), Step Movement (D), Repetitions, Duration, Response Time, Interval Time | ←→↑↓ (cuadro saliente), Enter, D | Break point (D), Recovery point (D) | PDF-p26-29 |
| D-004 | Fusional Vergence (Convergence) | Test Distance (cm), Max Convergence (D), Step Movement (D), Repetitions, Duration, Response Time, Interval Time | ←→↑↓ (cuadro saliente), Enter, D | Break point (D), Recovery point (D) | PDF-p26-29 |

### 3.2 BYNOCS Comprehensive (adicionales)

| ID | Test | Settings | Teclas/Input | Métricas Output | Referencia |
|----|------|----------|--------------|-----------------|------------|
| D-010 | W4DT | Mode (Near/Far/Both), Distance Near (cm), Distance Far (cm) | Form selection, ←→↑↓ (adjust) | BSV vs Diplopia, Scotoma size, Deviation | PDF-p180-182 |
| D-011 | Visual Functions | Test Distance (4m/2m/1m/0.5m), Eye Tested, Chart Types, Optotype (alphabets/numbers) | Click (select last line), Enter, D | logMAR per eye, 6/x or 20/x equivalent | PDF-p183-186 |
| D-012 | Colour Vision | Eye (Right/Left) | "Seen:" text input (number or "U" if unsure), Submit, Tab (next section), D | Pass/Fail per plate, Classification (normal/protan/deutan/total) | PDF-p187 |
| D-013 | Stereopsis (Distance) | Test Distance (300/400/600 cm), Response Time, Interval Time | ←→↑↓ (cuadro saliente), Enter, D | Stereoacuity (arcsec) | PDF-p188-190 |
| D-014 | Stereopsis (Near) | Test Distance (40 cm fixed), Response Time, Interval Time | ←→↑↓ (cuadro saliente), Enter, D | Stereoacuity (arcsec) | PDF-p191-193 |
| D-015 | Eye Movements (Saccades) | Fixating Eye (L/R/Both), Target Position, Viewing Distance, Activity Time, Response Time | ←→↑↓ (arrow direction match), D | Correct/Incorrect/Total per quadrant+eye, Accuracy %, Avg RT | PDF-p194-200, p30-40 |
| D-016 | Eye Movements (Pursuits) | Viewing Distance, Fixating Eye, #Crowding Targets, Activity Time, Response Time, Difficulty (1X/1.5X/2X) | ←→↑↓ (direction), Number selection popup (click), Stop button | Correct/Incorrect/Total, Accuracy %, Avg RT, Digit selection performance | PDF-p194-200, p30-40, Video1 |
| D-017 | Visual Memory | Test Distance, Eye Selection, Difficulty, Activity Time, Flash Time | Click (multiple choice popup "Select the number you just saw"), Stop button | Correct/Incorrect, Total, Max sequence length, Avg RT | PDF-p201-206, p41-46 |
| D-018 | Aniseikonia (Beta) | Viewing Distance, Diameter | ←→↑↓ (adjust size), Enter (calculate), D | Difference % Horizontal, Difference % Vertical, per eye (minified view) | PDF-p207-211 |
| D-019 | EOM Function (Beta) | Test Distance, Diameter, Fixating Eye, Z-axis, Mode (9/25 positions), Target Size | ←→↑↓ (align semicircles), D | Deviations H/V/Cyclo per gaze position (1-9 or 25) | PDF-p212-214 |

---

## 4. Terapias/Juegos (🎮)

### 4.1 Settings Comunes (Template Dicóptico)

| Setting | Tipo | Rango | Default | Descripción |
|---------|------|-------|---------|-------------|
| Suppressed Eye Selection | Radio | Left/Right | Right | Ojo con supresión a tratar |
| Intensity Left | Slider | 0-255 | 255 | Intensidad color ojo izquierdo |
| Intensity Right | Slider | 0-255 | 255 | Intensidad color ojo derecho |
| Reset | Button | - | - | Resetear intensidades |
| Activity Time | Number | 1-60 min | 5 | Duración sesión |
| Offset Position | Number | Dioptre | 0 | Offset prismático |

### 4.2 Catálogo de Juegos

| ID | Juego | Settings Específicos | Teclas | Métricas | HUD Overlay | Referencia |
|----|-------|---------------------|--------|----------|-------------|------------|
| G-001 | SuperBall | DEC ball size, LEC ball size, Ball speed | Spacebar (start), ←→ (mover bowl), D (detalle) | Score, Targets, Correct/Incorrect, Final logMAR | Time, Level, Score | PDF-p47-52 |
| G-002 | SuperCar | Target Size logMAR (dom eye), Near VA logMAR (supp eye) | ←→ (cambiar carril), Spacebar (pause/resume), D | Level, Score, Distance, Speed, logMAR, Targets Correct/Incorrect | Time, Level, Score, Speed, Distance, logMAR | PDF-p53-58 |
| G-003 | SuperMan | Same as SuperCar | ←→, Spacebar, D | Same as SuperCar | Same | PDF-p59-69 |
| G-004 | SuperSquad | Mission selection (Sky Force, etc) | ↑↓ (depth), ←→ (move/rotate), Enter/S (shoot), Spacebar (pause), D | Score, Levels/Sublevels | Time, Level, Score, Convergence, Range, Speed | PDF-p70-80 |
| G-005 | Super Coin Catch | - | Spacebar (start), ←→ (mover catcher), D | Score, Level, Targets Correct/Incorrect | Time, Level, Score (+1/+2/-1 items) | PDF-p81-91 |
| G-006 | SuperDragon(s) | Same as SuperCar | ←→, Spacebar, D | Same as SuperCar | Same | PDF-p92-102 |
| G-007 | SuperJetSki | Same as SuperCar | Same | Same | Same | PDF-p103-109 |
| G-008 | Find and Arrange | Mode (Convergence/Divergence/Both) | Click (level 1 select), Enter (depth match level 2), Spacebar (pause) | Score, Rounds/Levels, Attempts Failed | Time, Target, Attempt Failed | PDF-p110-113 |
| G-009 | Catch the Patch | - | Spacebar (start), ←→ (mover catcher), D | Score, Targets Correct/Incorrect | Time, Score | PDF-p114-118 |
| G-010 | SuperBee / Super3D | - | ↑↓ (depth), Spacebar (pause) | Score, Levels | Time, Score | Help reference |

---

## 5. Activity Player Framework (❓)

| ID | Feature | Ruta | Acciones | Elementos | Referencia |
|----|---------|------|----------|-----------|------------|
| A-001 | Activity Player Shell | `/customer/gameframework/index.html?...` | Load, Configure, Execute | Query params: activityId, patientId, sessionId, token | Video1 |
| A-002 | Settings Screen | First screen | Configure, Start | Dynamic form from settingsSchema, Start Activity button, Help button | Video1-0:30 |
| A-003 | Warnings | Overlay | Dismiss | "Maximize window", "Google Chrome recommended" | Video1-0:45 |
| A-004 | Eye Alignment | Pre-check | Adjust, Confirm | "Align this box to eye level using up/down arrows and press Enter" | Video1-1:00 |
| A-005 | Processing Screen | Loader | Wait | "Processing your request, please wait!" | Video2 |
| A-006 | Activity Execution | Main | Play | Unity WebGL canvas, HUD overlay (Time, Level, Score, etc) | Video1 |
| A-007 | Results Modal | Post-activity | View, Close | Summary metrics, Close button | Video1 |
| A-008 | Help Page | `/customer/gameframework/help.html?...` | View | Accordion by activity: Purpose, Keys, Benefit, WebGL settings section | Video1, PDF-p13-21 |

---

## 6. Licencias (🔑)

| ID | Feature | Ubicación | Acciones | Datos | Referencia |
|----|---------|-----------|----------|-------|------------|
| L-001 | Balance Licenses | Header global | View | Número actual (ej: "Balance Licenses: 2") | Video2 |
| L-002 | Consume on Start | Diagnostics tab | Auto | Lite: -1, Comprehensive: -2 | Video2-1:50 |
| L-003 | Available Licenses | Therapy tab | View | Lista de licencias disponibles | Video2 |
| L-004 | Assign License | Therapy tab | Assign | Select patient, assign | Video2 |
| L-005 | Revoke License | Therapy tab | Revoke | Select, revoke, confirm | Video2 |

---

## 7. Reportes Export (📊)

| ID | Feature | Formato | Contenido | Referencia |
|----|---------|---------|-----------|------------|
| R-001 | Diagnostic Report PDF | PDF | Patient info, VA table, Asthenopia, Test results, Reference ranges | PDF-p126 |
| R-002 | Therapeutic Report PDF | PDF | Sessions, Scores, LogMAR progression | PDF-p137 |

---

## Resumen de Cobertura

| Categoría | Total Features | Implementadas | % |
|-----------|----------------|---------------|---|
| Portal Clínico | 30 | 0 | 0% |
| Calibración | 5 | 0 | 0% |
| Diagnósticos Lite | 4 | 0 | 0% |
| Diagnósticos Comprehensive | 10 | 0 | 0% |
| Terapias/Juegos | 10 | 0 | 0% |
| Activity Player | 8 | 0 | 0% |
| Licencias | 5 | 0 | 0% |
| Reportes | 2 | 0 | 0% |
| **TOTAL** | **74** | **0** | **0%** |

---

> [!NOTE]
> Este documento se actualiza conforme se implementan features. El gate para avanzar al Capítulo 2 es **100% de cobertura en esta matriz**.
