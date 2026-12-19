# ECG Lab — Pattern Catalog & Developer Guide

The **ECG Lab** (`/ecg-lab`) is a real-time 60 fps dual-channel `<canvas>` oscilloscope modeled directly on the Home page bedside monitor (`HeroMonitor`). It requires **zero external APIs**, runs completely client-side, and adapts automatically to all three site themes (**Light**, **Dark**, **Red Grid**).

---

## Architecture

| File | Responsibility |
| :--- | :--- |
| [`src/app/ecg-lab/page.tsx`](../src/app/ecg-lab/page.tsx) | App Router page shell, metadata, breadcrumbs, and educational notice. |
| [`src/components/EcgLabClient.tsx`](../src/components/EcgLabClient.tsx) | Live `<canvas>` oscilloscope, offscreen grid caching, RAF loop, controls, quiz mode, search, and category filters. |
| [`src/lib/ecg-lab-data.ts`](../src/lib/ecg-lab-data.ts) | Structured catalog of all 29 patterns (`EcgLabId`, categories, HR, SpO₂, intervals, criteria, pearls). |
| [`src/lib/ecg-lab-waveforms.ts`](../src/lib/ecg-lab-waveforms.ts) | Pure, allocation-free mathematical waveform synthesizer returning `{ ecg, pleth, isRPeak }`. |

### Performance Design
- **Offscreen grid cache:** The millimeter ECG grid and lead label are rendered onto an offscreen canvas only on resize, theme change, or lead switch — never redrawn 60×/sec.
- **Zero per-frame React re-renders:** Animation state lives in refs inside the `requestAnimationFrame` loop.
- **Smart pausing:** Automatically pauses when scrolled out of view (`IntersectionObserver`) or when the browser tab is hidden (`visibilitychange`).
- **Smooth pulse indicator:** R-peak beat marker updates `transform` and `opacity` directly via ref.

---

## Interactive Controls

| Control | Options / Action |
| :--- | :--- |
| **Play / Pause** | Freezes or resumes the scrolling trace (`Space`). |
| **Sweep Speed** | `25 mm/s` (4.2 s window) or `50 mm/s` (2.1 s zoomed window). |
| **Gain** | `5 mm/mV` (0.5×), `10 mm/mV` (1× standard), or `20 mm/mV` (2× amplified). |
| **SpO₂ PLETH** | Shows or hides the lower pulse oximetry channel. |
| **Quiz Mode** | Hides diagnosis, intervals, and criteria until **Reveal diagnosis** is pressed. |
| **Navigation** | **Prev / Next** buttons or `←` / `→` arrow keys. |
| **Search & Filter** | Filter by any of the 7 clinical categories or search by name, lead, clue, or abbreviation. |

---

## Complete Pattern Catalog (29 Patterns)

### Sinus Rhythms (4)
1. **Normal Sinus Rhythm (NSR)** — Lead II · 72 bpm · Core
2. **Sinus Bradycardia** — Lead II · 46 bpm · Core
3. **Sinus Tachycardia** — Lead II · 128 bpm · Core
4. **Sinus Arrhythmia** — Lead II · 68 bpm · Core

### Hypertrophy & Atrial Enlargement (4)
5. **Left Atrial Enlargement (LAE — P Mitrale)** — Lead II · 72 bpm · Intermediate
6. **Right Atrial Enlargement (RAE — P Pulmonale)** — Lead II · 86 bpm · Intermediate
7. **Left Ventricular Hypertrophy (LVH with Strain)** — Lead V5/V6 · 74 bpm · Intermediate *(default)*
8. **Right Ventricular Hypertrophy (RVH)** — Lead V1 · 84 bpm · Intermediate

### Bundle Branch Blocks (4)
9. **Left Bundle Branch Block (LBBB)** — Lead V6 · 70 bpm · Intermediate
10. **Right Bundle Branch Block (RBBB)** — Lead V1 · 74 bpm · Intermediate
11. **Incomplete RBBB** — Lead V1 · 72 bpm · Intermediate
12. **Trifascicular Block (1st° AVB + RBBB)** — Lead V1 · 54 bpm · Advanced

### Atrial & SVT (5)
13. **Atrial Fibrillation (AFib)** — Lead II · 110 bpm · Core
14. **Atrial Flutter (Typical 3:1)** — Lead II · 100 bpm · Core
15. **Premature Atrial Contraction (PAC)** — Lead II · 76 bpm · Intermediate
16. **Supraventricular Tachycardia (AVNRT)** — Lead II · 182 bpm · Intermediate
17. **Wolff-Parkinson-White (WPW) Pattern** — Lead II · 82 bpm · Advanced

### AV Blocks (4)
18. **First-Degree AV Block** — Lead II · 68 bpm · Core
19. **2nd-Degree AV Block — Mobitz I (Wenckebach)** — Lead II · 62 bpm · Intermediate
20. **2nd-Degree AV Block — Mobitz II** — Lead II · 54 bpm · Intermediate
21. **Third-Degree (Complete) AV Block** — Lead II · 38 bpm · Advanced

### Ventricular Arrhythmias (3)
22. **Premature Ventricular Contraction (PVC)** — Lead II · 74 bpm · Core
23. **Monomorphic Ventricular Tachycardia (VT)** — Lead II · 176 bpm · Core
24. **Torsades de Pointes (Polymorphic VT)** — Lead II · 215 bpm · Advanced

### Ischemia, Electrolytes & Channels (5)
25. **Acute STEMI (Convex ST Elevation)** — Lead II · 86 bpm · Core
26. **Subendocardial Ischemia / NSTEMI** — Lead V5 · 90 bpm · Intermediate
27. **Hyperkalemia (Peaked T Waves)** — Lead V3 · 64 bpm · Intermediate
28. **Hypokalemia (Prominent U Waves)** — Lead V3 · 70 bpm · Intermediate
29. **Brugada Pattern (Type 1 Coved)** — Lead V1/V2 · 72 bpm · Advanced

---

## Adding a New ECG Pattern

1. Add the new slug to the `EcgLabId` union in `src/lib/ecg-lab-data.ts`.
2. Append its metadata object (name, category, lead, HR, SpO₂, intervals, criteria, pearl) to `ECG_LAB_PATTERNS`.
3. Add a matching `case "<slug>":` in `sampleEcgLabWaveform()` in `src/lib/ecg-lab-waveforms.ts` returning finite `{ ecg, pleth, isRPeak }`.
4. Add relevant keywords to the **ECG Lab** entry in `src/lib/study-search.ts`.
5. Run `npm run lint` and `npx tsc --noEmit` to verify exhaustiveness (TypeScript's `switch` will catch missing cases).

> **Educational reminder:** Waveforms are mathematically synthesized for academic study — not patient recordings or diagnostic references.
