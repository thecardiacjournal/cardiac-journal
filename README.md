<div align="center">

<a href="https://cardiac-journal.vercel.app">
  <img src="./public/logo.svg" alt="The Cardiac Journal Logo" width="280" />
</a>

# The Cardiac Journal

**Your Learning Hub For Cardiology**

A fast, academic learning hub built for **Cardiac Care Technology (CCT)** students — featuring structured year-wise notes, previous year questions (PYQs), a live **60 fps dual-channel ECG Lab**, an interactive **3D Cardiac Cycle Lab**, diagnostic **ECG & Echo libraries**, **mock tests**, and a **smart study assistant**.

<br />

[![Live Site](https://img.shields.io/badge/Live%20Site-cardiac--journal.vercel.app-a30f2d?style=for-the-badge&logo=vercel&logoColor=white)](https://cardiac-journal.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16.5.3-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.1-149eca?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.3.3-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Three.js](https://img.shields.io/badge/Three.js-0.187-111111?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ed?style=for-the-badge&logo=docker&logoColor=white)](./docs/DOCKER.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-1e6b3a?style=for-the-badge)](./LICENSE)

<br />

[![CI](https://github.com/thecardiacjournal/cardiac-journal/actions/workflows/ci.yml/badge.svg)](https://github.com/thecardiacjournal/cardiac-journal/actions/workflows/ci.yml)
[![PRs Welcome](https://img.shields.io/badge/PRs-Welcome-a30f2d.svg?style=flat-square)](./CONTRIBUTING.md)
[![Code of Conduct](https://img.shields.io/badge/Code%20of%20Conduct-Contributor%20Covenant-1f4e79.svg?style=flat-square)](./CODE_OF_CONDUCT.md)
[![Security Policy](https://img.shields.io/badge/Security-Policy-8a5a00.svg?style=flat-square)](./SECURITY.md)

<br />

[**Explore Live App**](https://cardiac-journal.vercel.app) · [**ECG Lab**](https://cardiac-journal.vercel.app/ecg-lab) · [**Animation Lab**](https://cardiac-journal.vercel.app/animation-lab) · [**Setup Guide**](./docs/SETUP.md) · [**Report a Bug**](https://github.com/thecardiacjournal/cardiac-journal/issues/new/choose)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Screenshots (Phase 1)](#screenshots-phase-1)
- [Key Features](#key-features)
- [Live ECG Lab — 29 Patterns](#live-ecg-lab--29-patterns)
- [Interactive 3D Animation Lab](#interactive-3d-animation-lab)
- [Themes & Editorial Design System](#themes--editorial-design-system)
- [Routes & Site Map](#routes--site-map)
- [Architecture](#architecture)
- [API Endpoints](#api-endpoints)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [Security & Privacy Model](#security--privacy-model)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [Medical & Educational Disclaimer](#medical--educational-disclaimer)
- [License](#license)

---

## Overview

**The Cardiac Journal** is designed to give Cardiac Care Technology students a single, calm, distraction-free study workspace — no ads, no paywalls, and no paid AI keys required.

- **Zero hardcoded dummy content** — notes, PYQs, ECG cases, Echo cases, quiz banks, and video lectures are synced dynamically from cloud-hosted sources via server-side caching (`"use cache"` + `cacheLife("hours")`).
- **Built-in interactive simulators** — a mathematically synthesized **29-pattern dual-channel ECG Lab** and a **3D cardiac cycle model** run smoothly at 60 fps right in the browser.
- **Fast & GPU-friendly** — offscreen canvas grid caching, `IntersectionObserver` + `visibilitychange` auto-pause, `transform`-only animations, and `prefers-reduced-motion` support.
- **Installable PWA** — includes dynamic favicons, Apple touch icons, maskable icons, web manifest, and Open Graph / Twitter social cards.

---

## Screenshots (Phase 1)

<div align="center">

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/assets/home-monitor.png" alt="Home page with live dual-channel ECG monitor" width="100%" /><br />
      <sub><b>Home &amp; Live Monitor</b> — Dual-channel Lead II + SpO₂ (Red Grid theme)</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/assets/bedside-tools.png" alt="Quick bedside tools and live cardiac cycle" width="100%" /><br />
      <sub><b>Quick Bedside Tools</b> — Live cycle, HR/QTc calculator &amp; references</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/assets/ecg-lab-monitor.png" alt="ECG Lab live LVH monitor" width="100%" /><br />
      <sub><b>ECG Lab Monitor</b> — Live LVH waveform, speed, gain &amp; calipers</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/assets/ecg-lab-catalog.png" alt="ECG Lab searchable pattern catalog" width="100%" /><br />
      <sub><b>ECG Lab Catalog</b> — Searchable, filterable rhythm library</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/assets/ecg-library.jpg" alt="ECG Library real case strips" width="100%" /><br />
      <sub><b>ECG Library</b> — Real anonymized cases with on-demand answers</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/assets/echo-library.jpg" alt="Echo Library cases and MCQs" width="100%" /><br />
      <sub><b>Echo Library</b> — Echo frames &amp; loops with MCQs and answers</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/assets/mock-tests.png" alt="AI Mock Tests configuration screen" width="100%" /><br />
      <sub><b>AI Mock Tests</b> — Randomized timed quizzes &amp; score breakdown</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/assets/animation-lab-3d.jpg" alt="Animation Lab Module 01 3D Cardiac Cycle" width="100%" /><br />
      <sub><b>Animation Lab (3D)</b> — Interactive cardiac cycle, valves &amp; Wiggers curves</sub>
    </td>
  </tr>
</table>

</div>

---

## Key Features

| Module | What Students Get |
| :--- | :--- |
| **Cardiology Notes** | Year-wise Second & Third Year CCT libraries organized by subject (presentations, typed notes, handwritten notes). |
| **Exam Preparation** | Dedicated Second Year and Third Year PYQ & most-repeated question archives. |
| **ECG Lab** | Live 60 fps dual-channel `<canvas>` oscilloscope with **39 synthesized ECG patterns** (incl. LVH, RVH, LAE, RAE, LBBB, RBBB, LAFB, LPFB, Pericarditis, Wellens, VFib, Asystole), sweep speed (`25`/`50 mm/s`), gain (`5`/`10`/`20 mm/mV`), `SpO₂` PLETH trace, **interactive calipers** (`Δt` ms / boxes / bpm), and blind **Quiz mode**. |
| **ECG Library** | Real anonymized ECG case gallery with zoomable viewer and on-demand **View answer** reveal (answers only — no MCQ spoilers). |
| **Echo Library** | Transthoracic echocardiography still frames & loops with interactive MCQ options and server-verified answer reveal. |
| **AI Mock Tests** | Randomized MCQ assessments with timer, topic filtering, instant explanations, and score breakdowns. |
| **Animation Lab** | **Module 01:** Interactive **3D Cardiac Cycle** (Three.js) with hinged valves, cutaway mode, 4 camera presets, Lead II ECG & Wiggers curves, anatomy labels, and Web Audio **S1/S2** sounds. **Module 02:** Interactive **Cardiac Conduction System** schematic synced with Lead II ECG. |
| **Bedside Tools Strip** | Quick-access interactive heart beat demo, clinical calculators, normal reference ranges, and cardiac conduction timeline on the home page. |
| **Inaya AI** | Curly-hair portrait chatbot (`/api/chat`) — **100% local (zero external AI APIs or limits)** with **40 CCT study guides**, all **39 ECG Lab patterns**, **30-question interactive viva quiz**, **5 live calculators** (`hr`, `map`, `qtc`, `co`, `ef`), fuzzy typo matching, English/Hinglish banter, jokes, crying/laughing/angry reactions, and live notes search. |
| **3-Theme Engine** | Instant switching between **Light** (editorial white), **Dark** (charcoal), and **Red Grid** (dark crimson millimeter ECG grid) — with a theme-reactive brand logo. |

---

## Live ECG Lab — 39 Patterns

Modeled directly after the home page bedside monitor (`HeroMonitor`), [`/ecg-lab`](https://cardiac-journal.vercel.app/ecg-lab) synthesizes every waveform in real time inside pure TypeScript functions ([`src/lib/ecg-lab-waveforms.ts`](./src/lib/ecg-lab-waveforms.ts)) with zero per-frame allocations.

| Category | Patterns Included |
| :--- | :--- |
| **Sinus Rhythms (4)** | Normal Sinus Rhythm (NSR), Sinus Bradycardia, Sinus Tachycardia, Sinus Arrhythmia |
| **Hypertrophy & Atrial Enlargement (4)** | **LAE** (*P mitrale*), **RAE** (*P pulmonale*), **LVH** (with strain), **RVH** (dominant R in V1) |
| **Bundle Branch & Fascicular Blocks (7)** | **LBBB**, **RBBB**, Incomplete RBBB, **LAFB**, **LPFB**, Bifascicular (RBBB+LAFB), Trifascicular |
| **Atrial & SVT (5)** | Atrial Fibrillation (AFib), Atrial Flutter (3:1 sawtooth), PAC, SVT (AVNRT), WPW (delta wave) |
| **AV Blocks & Escape (5)** | 1st° AV Block, Mobitz I (Wenckebach), Mobitz II, 3rd° Complete AV Block, Junctional Escape |
| **Ventricular Arrhythmias (5)** | PVC, Monomorphic VT, Torsades de Pointes, Ventricular Fibrillation (VFib), Asystole |
| **Ischemia, Electrolytes & Channels (9)** | Acute STEMI, NSTEMI, Acute Pericarditis, Wellens (Type A), Hyperkalemia, Hypokalemia, Long QT, Digoxin Effect, Brugada (Type 1) |

**Interactive controls:** `Play/Pause` · `25 / 50 mm/s` sweep · `5 / 10 / 20 mm/mV` gain · `SpO₂` toggle · **`Calipers`** (`Δt` ms, small boxes, equiv. bpm) · `Quiz mode` (blind rhythm ID + reveal) · `Prev/Next` · Keyboard shortcuts (`Space`, `←`, `→`).

See the full catalog & developer guide in [**`docs/ECG_LAB.md`**](./docs/ECG_LAB.md).

---

## Interactive 3D Animation Lab

[`/animation-lab`](https://cardiac-journal.vercel.app/animation-lab) renders **Module 01 — Cardiac Cycle 3D** ([`src/components/CardiacCycle3D.tsx`](./src/components/CardiacCycle3D.tsx)) using **Three.js**:

- Synchronized **Lead II ECG** & **Wiggers pressure curves** (aortic, ventricular, atrial)
- Physically damped, hinged **AV & semilunar valves**
- **4 camera presets** + interactive orbit/zoom + **cutaway view**
- **3D-projected anatomy labels** clamped cleanly to mobile/desktop viewports
- Synthesized **Web Audio S1 ("lub") / S2 ("dub")** heart sounds
- Fully theme-aware across **Light**, **Dark**, and **Red Grid** themes
- Auto-pauses off-screen and in background tabs

---

## Themes & Editorial Design System

The UI pairs **Libre Baskerville** (academic headings) with **Inter** (clean UI/body text), sharp `0px` architectural corners, and a **3-mode CSS custom property theme engine** ([`src/app/globals.css`](./src/app/globals.css)):

| Theme | `data-theme` | Primary | Background | Surface | Feel |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Light** | `light` | `#A30F2D` | `#F2F2F2` | `#FFFFFF` | Crisp editorial journal |
| **Dark** | `dark` | `#E04A65` | `#121212` | `#1A1A1A` | Low-glare night study |
| **Red Grid** | `crimson` | `#FB7185` | `#14070A` | `#1F0C11` | Fixed GPU-composited millimeter ECG grid |

> The inline SVG logo ([`src/components/BrandLogo.tsx`](./src/components/BrandLogo.tsx)) dynamically adapts its heart, ECG trace, divider, and typography tokens to the active theme with zero extra network requests.

---

## Routes & Site Map

```text
/                                                  Home landing page & live bedside monitor
/home                                              Alias for home view
/cardiology-notes                                  Cardiology Notes overview
/cardiology-notes/second-year                      Second Year CCT hub
/cardiology-notes/second-year/[subject]            Subject notes library (4 subjects)
/cardiology-notes/third-year                       Third Year CCT hub
/cardiology-notes/third-year/[subject]             Subject notes library (3 subjects)
/cardiology-notes/second-year-exam-preparation     Second Year PYQs & exam prep
/cardiology-notes/third-year-exam-preparation      Third Year PYQs & exam prep
/ecg-lab                                           Live 60 fps 29-pattern ECG Lab simulator
/ecg-library                                       Anonymized ECG cases (answers on demand)
/echo-library                                      Echo frames/loops with MCQs & answer reveal
/ai-mock-tests                                     Randomized timed MCQ mock tests
/animation-lab                                     Interactive 3D Cardiac Cycle & video lectures
/about                                             About The Cardiac Journal
/disclaimer                                        Medical & educational disclaimer
```

Auto-generated SEO & PWA routes: `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, `/icon.svg`, `/apple-icon`, `/icon-192`, `/icon-512`, `/opengraph-image`, `/twitter-image`.

---

## Architecture

```mermaid
flowchart LR
    Browser["Student Browser\n(Next.js React 19 UI)"]
    Pages["App Router RSC Pages\n(Static + Partial Prerender)"]
    Cache["Next.js 16 Cache\n('use cache' · hours)"]
    API_Ans["POST /api/case-answer\n(no-store)"]
    API_Chat["POST /api/chat\n(Free Local Search)"]
    API_Sync["POST /api/drive/sync\n(Secret-Protected)"]
    Drive["Google Drive API v3\n(Notes · PYQs · ECG · Echo)"]
    Sheets["Google Sheets API v4\n(MCQs · Answers · Videos)"]

    Browser --> Pages
    Pages --> Cache
    Browser -->|"Click 'View answer'"| API_Ans
    Browser -->|"Study help query"| API_Chat
    Admin["Owner / Webhook"] --> API_Sync
    API_Sync -->|"revalidateTag()"| Cache
    Cache --> Drive
    Cache --> Sheets
    API_Ans --> Cache
    API_Chat --> Cache
```

> **Note:** Initial HTML and RSC props for ECG and Echo libraries **never contain answers or spreadsheet identifiers**. Answers are resolved exclusively on the server through `POST /api/case-answer` with `Cache-Control: no-store`.

---

## API Endpoints

| Method | Endpoint | Purpose | Auth / Caching |
| :---: | :--- | :--- | :--- |
| `POST` | `/api/case-answer` | Reveals ECG/Echo case answer (single or batch) on demand. | Public · `no-store` |
| `POST` | `/api/chat` | Searches notes, question bank, ECG/Echo cases, and video library. | Public · no paid LLM key |
| `GET` | `/api/drive/sync` | Health status of configured Drive, Sheets, quiz, video, ECG & Echo sources. | Public status (no secrets) |
| `POST` | `/api/drive/sync` | On-demand cache invalidation (`revalidateTag("drive-content")`). | `x-sync-secret` header |

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | [Next.js 16.5.3](https://nextjs.org/) (App Router, Turbopack, `cacheComponents`, `partialPrefetching`) |
| **UI Library** | [React 19.3.1](https://react.dev/) & [Tailwind CSS 4.3.3](https://tailwindcss.com/) |
| **Language** | [TypeScript 5](https://www.typescriptlang.org/) (strict) |
| **3D Graphics** | [Three.js 0.187](https://threejs.org/) (`@types/three`) |
| **2D Oscilloscope** | Native HTML5 `<canvas>` with offscreen grid caching |
| **Audio** | Web Audio API synthesizer (S1/S2 heart sounds) |
| **Content Backends** | Google Drive API v3 & Google Sheets API v4 (server-side only, cached) |
| **Code Quality** | ESLint 10 (`eslint-config-next`), TypeScript `tsc --noEmit`, GitHub Actions CI |
| **Hosting** | [Vercel](https://vercel.com/) |

---

## Quick Start

### Prerequisites

- **Node.js** `20+` (LTS recommended)
- **npm** `10+`

### 1. Clone & install

```bash
git clone https://github.com/thecardiacjournal/cardiac-journal.git
cd cardiac-journal
npm install
```

### 2. Configure environment variables

Copy the example file and fill in your API keys (optional for pure UI / ECG Lab / Animation Lab exploration):

```bash
cp .env.example .env.local
```

> **Windows PowerShell:**
> ```powershell
> Copy-Item .env.example .env.local
> ```

### 3. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Verify code quality

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

> **Windows note:** If Windows Application Control blocks the native SWC binary during local `npm run build`, verify locally with `npm run lint` and `npx tsc --noEmit` — production Linux builds on Vercel, GitHub Actions, and Docker run `next build` normally.

### 5. Run with Docker (optional)

```bash
docker compose up --build -d
```

See [**`docs/DOCKER.md`**](./docs/DOCKER.md) for plain `docker` commands, hot-reload dev mode, custom ports, and runtime secret handling.

---

## Environment Variables

All backend keys are **server-only** — never prefix them with `NEXT_PUBLIC_`.

| Variable | Vercel Alias | Required | Purpose |
| :--- | :---: | :---: | :--- |
| `GOOGLE_DRIVE_API_KEY` | `drivelink` | For live notes/media | Google Drive API v3 key for folders, PDFs, PPTX, ECG & Echo files. |
| `GOOGLE_SHEETS_API_KEY` | `spsheet` | For live quizzes/answers | Google Sheets API v4 key (falls back to Drive key if enabled on both APIs). |
| `GOOGLE_SHEET_QUIZ_URL` | — | Optional | Spreadsheet URL/ID containing `Questions` (and optionally `Videos`) tab. |
| `GOOGLE_SHEET_QUIZ_TAB` | — | Optional | Custom tab name for MCQs (default: `Questions`). |
| `GOOGLE_SHEET_VIDEOS_URL` | — | Optional | Separate spreadsheet URL/ID for embedded video lectures. |
| `GOOGLE_SHEET_VIDEOS_TAB` | — | Optional | Custom tab name for videos (default: `Videos`). |
| `GOOGLE_SHEET_ECG_URL` | — | Optional | Override URL/ID for ECG Answer Manager spreadsheet. |
| `GOOGLE_SHEET_ECHO_URL` | — | Optional | Override URL/ID for Echo Case Database spreadsheet. |
| `DRIVE_REVALIDATE_SECRET` | — | Optional | Secret required by `POST /api/drive/sync` for instant cache refresh. |

For step-by-step cloud console & Vercel setup instructions, see [**`docs/SETUP.md`**](./docs/SETUP.md).

---

## Project Structure

```text
the-cardiac-journal/
├── .github/
│   ├── ISSUE_TEMPLATE/        # Bug, feature, and clinical content templates
│   ├── workflows/ci.yml       # Lint, TypeScript, and Next.js build CI
│   ├── dependabot.yml         # Weekly dependency updates
│   └── PULL_REQUEST_TEMPLATE.md
├── docs/
│   ├── DOCKER.md              # Production & dev Docker container guide
│   ├── ECG_LAB.md             # 29-pattern ECG Lab catalog & extension guide
│   └── SETUP.md               # Environment, API & Vercel deployment guide
├── public/                    # Static logo, maskable icon, and assets
├── src/
│   ├── app/                   # Next.js App Router pages, metadata, API routes
│   │   ├── api/               # case-answer, chat, drive/sync
│   │   ├── cardiology-notes/  # Year-wise notes & exam prep routes
│   │   ├── ecg-lab/           # Live 60 fps ECG Lab simulator
│   │   ├── ecg-library/       # Anonymized ECG case gallery
│   │   ├── echo-library/      # Echo imaging cases with MCQs
│   │   ├── ai-mock-tests/     # Mock test assessment page
│   │   ├── animation-lab/     # 3D cardiac cycle & video lectures
│   │   ├── about/             # About page
│   │   └── disclaimer/        # Educational disclaimer
│   ├── components/            # Reusable UI, monitors, 3D model, theme engine
│   ├── content/               # Subject metadata, updates, fallback quizzes
│   └── lib/                   # API loaders, waveform engine, search, site config
├── .dockerignore              # Excludes secrets, node_modules & docs from images
├── .editorconfig              # Consistent indentation & UTF-8 LF rules
├── .env.example               # Environment variable template
├── .gitattributes             # Cross-platform line-ending rules
├── .nvmrc                     # Pinned Node.js version (22)
├── AGENTS.md                  # Next.js 16 workspace instructions
├── tests/                     # Node built-in unit test suite (`npm test`)
├── CHANGELOG.md               # Release & feature history
├── CODE_OF_CONDUCT.md         # Community standards
├── compose.yaml               # Production & dev Docker Compose config
├── CONTRIBUTING.md            # How to contribute
├── Dockerfile                 # Multi-stage standalone production image
├── Dockerfile.dev             # Hot-reload development image
├── LICENSE                    # MIT License
├── README.md                  # You are here
└── SECURITY.md                # Security & vulnerability disclosure policy
```

---

## Security & Privacy Model

- **Server-only credentials:** API keys are read strictly inside server components and route handlers.
- **No answer leakage:** ECG and Echo answers are never serialized into initial HTML, props, or client bundles; they are returned exclusively by `POST /api/case-answer` with `Cache-Control: no-store`.
- **Rate limiting & HTTP headers:** Per-instance sliding-window rate limits protect `/api/case-answer` and `/api/chat` (`429` + `Retry-After`), and `next.config.ts` applies `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`.
- **Automated security scanning:** Weekly & PR **CodeQL** analysis (`.github/workflows/codeql.yml`) plus `public/.well-known/security.txt`.
- **Clean student UI:** No internal backend configuration, keys, or admin folder identifiers are exposed to students.
- **Safe cache refresh:** `POST /api/drive/sync` fails closed (`503`) if `DRIVE_REVALIDATE_SECRET` is unset, and returns `401` on mismatch.

To report a security issue, please review [**`SECURITY.md`**](./SECURITY.md).

---

## Documentation

| Document | Description |
| :--- | :--- |
| [**`docs/SETUP.md`**](./docs/SETUP.md) | Complete local setup, API configuration, sheet headers, and Vercel deployment. |
| [**`docs/DOCKER.md`**](./docs/DOCKER.md) | Production standalone Docker image, Compose setup, dev mode, and hardening. |
| [**`docs/ECG_LAB.md`**](./docs/ECG_LAB.md) | Reference for all 29 ECG patterns, monitor specs, and adding new waveforms. |
| [**`CONTRIBUTING.md`**](./CONTRIBUTING.md) | Branch workflow, coding conventions, checks, and PR checklist. |
| [**`CHANGELOG.md`**](./CHANGELOG.md) | Summary of features, improvements, and fixes. |
| [**`CODE_OF_CONDUCT.md`**](./CODE_OF_CONDUCT.md) | Community expectations (Contributor Covenant 2.1). |
| [**`SECURITY.md`**](./SECURITY.md) | Vulnerability disclosure process and security architecture notes. |

---

## Contributing

Contributions — from new synthesized ECG patterns and 3D cardiology modules to typo fixes and academic content improvements — are very welcome!

1. Read [**`CONTRIBUTING.md`**](./CONTRIBUTING.md).
2. Fork the repository and create a feature branch.
3. Run `npm run lint` and `npx tsc --noEmit` before opening a Pull Request.

---

## Medical & Educational Disclaimer

> **Important:** All content, waveforms, diagrams, mock questions, and 3D simulations on **The Cardiac Journal** are strictly for **academic education and examination preparation** for cardiac care technology students. Nothing in this repository or live site constitutes medical advice or is intended for diagnosing, treating, preventing, or managing any patient condition.

---

## License

This project is licensed under the **MIT License** — see the [`LICENSE`](./LICENSE) file for full details.

<div align="center">

<br />

**Advancing cardiac learning — built with precision for Cardiac Care Technology students.**

<sub>© 2026 The Cardiac Journal · Made with Next.js, React, TypeScript & Three.js</sub>

</div>
