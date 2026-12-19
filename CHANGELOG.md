# Changelog

All notable changes to **The Cardiac Journal** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added
- **ECG Lab (`/ecg-lab`)** — Dedicated live 60 fps dual-channel `<canvas>` oscilloscope simulator modeled on the home page bedside monitor with **39 synthesized ECG patterns** across 7 categories (including **LVH, RVH, LAE, RAE, LBBB, RBBB, LAFB, LPFB, Bifascicular, Trifascicular, Junctional Escape, Pericarditis, Wellens, Long QT, Digoxin Effect, VFib, Asystole**, AV blocks, atrial/SVT rhythms, ventricular arrhythmias, ischemia, electrolytes, and Brugada) plus **interactive measurement calipers** (`Δt` ms, small boxes, equiv. bpm).
- **Animation Lab Module 02 (`ConductionSystemModule`)** — Interactive Cardiac Conduction System schematic synced with Lead II ECG, slow-mo playback, stage selector, and clinical pathology correlates.
- **Security, Quality & Repo Hygiene** — Added HTTP security headers in `next.config.ts`, sliding-window API rate limiting (`src/lib/rate-limit.ts`) on `/api/case-answer` and `/api/chat`, CodeQL workflow, `CODEOWNERS`, `public/.well-known/security.txt`, `.editorconfig`, `.gitattributes`, `.nvmrc`, `!.env.example` fix in `.gitignore`, removed unused Next.js starter SVGs, and added Node built-in unit tests (`npm test`) wired into CI.
- Interactive ECG Lab controls: Play/Pause (`Space`), sweep speed (`25` / `50 mm/s`), gain (`5` / `10` / `20 mm/mV`), `SpO₂` PLETH toggle, blind **Quiz mode**, Prev/Next (`←` / `→`), search, and category filters.
- **3D Animation Lab (`/animation-lab`)** — Interactive Three.js Cardiac Cycle simulation (Module 01) with hinged damped valves, cutaway mode, 4 camera presets, synchronized Lead II ECG & Wiggers pressure curves, 3D-projected anatomy labels, and Web Audio S1/S2 heart sound synthesis.
- **3-Theme Editorial Design System** — Switchable **Light**, **Dark**, and **Red Grid** (GPU-composited millimeter ECG grid) themes with an inline theme-reactive brand logo.
- **Dynamic Content Backends** — Server-only Google Drive API v3 & Google Sheets API v4 loaders using Next.js 16 `use cache` (`cacheLife("hours")`) and `POST /api/drive/sync` on-demand revalidation.
- **Server-Verified Answer Reveal** — `POST /api/case-answer` (`Cache-Control: no-store`) for ECG Library (answers only) and Echo Library (MCQ options + answer reveal).
- **Free Study Assistant** — `POST /api/chat` searching notes, question banks, ECG/Echo cases, and video lectures without paid LLM keys.
- **PWA & Social Metadata** — Dynamic `icon.svg`, `apple-icon`, `icon-192`, `icon-512`, maskable icon, `manifest.ts`, `opengraph-image`, and `twitter-image`.
- **Inaya AI Emotional Intelligence & Modes (`inaya-personas.ts`)** — Detects student mood (`crisis`, `depressed`, `lonely`, `scared`, `sad`, `stressed`, `flirting`, `singing`, `roast`, `angry_motivation`, `funny_motivation`, `doubtful`, `advice`, `angry_user`, `playful`), explains mind-heart physiology (cortisol, vagal breathing, Takotsubo), sings original ECG/coronary rhymes, delivers funny & strict motivation, roasts playfully, gently handles self-harm crises with free helplines (`14416`, `988`, `findahelpline.com`), and adds a soft blue **`caring`** avatar ring & bubble state.
- **Phase 1 Screenshot Gallery** — Embedded 8 live screenshots under `docs/assets/` in `README.md`.
- **Docker Support** — Multi-stage non-root standalone `Dockerfile`, `Dockerfile.dev`, `.dockerignore`, `compose.yaml` (production + optional `dev` profile), conditional `output: "standalone"` in `next.config.ts`, and `docs/DOCKER.md`.
- **GitHub Community & Documentation** — Detailed `README.md`, `docs/SETUP.md`, `docs/ECG_LAB.md`, `LICENSE` (MIT), `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, `SECURITY.md`, issue templates, PR template, Dependabot config, and GitHub Actions CI workflow.

### Fixed
- Eliminated extra spurious `Option E` (`Echo1`/`Echo2`) matching bug by guarding short header candidates in `findColumn()` across `case-answers.ts`, `sheet-quiz.ts`, and `youtube.ts`.
- Added row-number key fallback (`EchoN` / `ECG N`) when spreadsheets omit an explicit `Case Number` column.
- Resolved scroll and animation lag by replacing `background-attachment: fixed` with GPU-composited `body::before`, using ref-driven scroll progress, adding offscreen canvas grid caching, and auto-pausing `HeroMonitor`, `EcgLabClient`, and `CardiacCycle3D` when off-screen or hidden.
- Removed hardcoded dummy notes, hardcoded SVG card libraries, and student-facing backend infrastructure mentions.
- Prevented repeated pattern names in ECG Lab catalog cards and fixed desktop header `Red Grid` button clipping across `1024px–1280px` viewports.

---

## [0.1.0] — Initial Release

### Added
- Next.js 16 App Router foundation with Libre Baskerville + Inter typography and responsive academic layout.
- Year-wise Cardiology Notes hierarchy (Second Year & Third Year CCT) and Exam Preparation routes.
- Core UI component library (`SiteHeader`, `SiteFooter`, `BrandLogo`, `Badge`, `Callout`, `Card`, `Accordion`, `Tabs`, `DataTable`, `ZoomableViewer`, `Breadcrumbs`).
- Bedside tools strip, ECG ticker strip, scroll progress bar, and smooth reveal transitions.
