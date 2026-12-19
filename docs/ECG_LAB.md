# ECG Lab — Pattern Catalog & Developer Guide

The **ECG Lab** (`/ecg-lab`) is a real-time 60 fps dual-channel `<canvas>` oscilloscope modeled directly on the Home page bedside monitor (`HeroMonitor`). It requires **zero external APIs**, runs completely client-side, and adapts automatically to all three site themes (**Light**, **Dark**, **Red Grid**).

---

## Architecture

| File | Responsibility |
| :--- | :--- |
| [`src/app/ecg-lab/page.tsx`](../src/app/ecg-lab/page.tsx) | App Router page shell, metadata, breadcrumbs, and educational notice. |
| [`src/components/EcgLabClient.tsx`](../src/components/EcgLabClient.tsx) | Live `<canvas>` oscilloscope, offscreen grid caching, RAF loop, controls, quiz mode, search, and category filters. |
| [`src/lib/ecg-lab-data.ts`](../src/lib/ecg-lab-data.ts) | Structured catalog of all 39 patterns (`EcgLabId`, categories, HR, SpO₂, intervals, criteria, pearls). |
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
| **Calipers** | Pauses trace and lets you click two points (**A** and **B**) to measure `Δt` in `ms`, small boxes, and equivalent `bpm`. |
| **Quiz Mode** | Hides diagnosis, intervals, and criteria until **Reveal diagnosis** is pressed. |
| **Navigation** | **Prev / Next** buttons or `←` / `→` arrow keys. |
| **Search & Filter** | Filter by any of the 7 clinical categories or search by name, lead, clue, or abbreviation. |

---

## Complete Pattern Catalog (39 Patterns)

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

### Bundle Branch & Fascicular Blocks (7)
9. **Left Bundle Branch Block (LBBB)** — Lead V6 · 70 bpm · Intermediate
10. **Right Bundle Branch Block (RBBB)** — Lead V1 · 74 bpm · Intermediate
11. **Incomplete RBBB** — Lead V1 · 72 bpm · Intermediate
12. **Left Anterior Fascicular Block (LAFB)** — Lead II · 74 bpm · Intermediate
13. **Left Posterior Fascicular Block (LPFB)** — Lead II · 72 bpm · Advanced
14. **Bifascicular Block (RBBB + LAFB)** — Lead V1 · 66 bpm · Advanced
15. **Trifascicular Block (1st° AVB + RBBB)** — Lead V1 · 54 bpm · Advanced

### Atrial & SVT (5)
16. **Atrial Fibrillation (AFib)** — Lead II · 110 bpm · Core
17. **Atrial Flutter (Typical 3:1)** — Lead II · 100 bpm · Core
18. **Premature Atrial Contraction (PAC)** — Lead II · 76 bpm · Intermediate
19. **Supraventricular Tachycardia (AVNRT)** — Lead II · 182 bpm · Intermediate
20. **Wolff-Parkinson-White (WPW) Pattern** — Lead II · 82 bpm · Advanced

### AV Blocks & Escape Rhythms (5)
21. **First-Degree AV Block** — Lead II · 68 bpm · Core
22. **2nd-Degree AV Block — Mobitz I (Wenckebach)** — Lead II · 62 bpm · Intermediate
23. **2nd-Degree AV Block — Mobitz II** — Lead II · 54 bpm · Intermediate
24. **Third-Degree (Complete) AV Block** — Lead II · 38 bpm · Advanced
25. **Junctional Escape Rhythm** — Lead II · 48 bpm · Intermediate

### Ventricular Arrhythmias (5)
26. **Premature Ventricular Contraction (PVC)** — Lead II · 74 bpm · Core
27. **Monomorphic Ventricular Tachycardia (VT)** — Lead II · 176 bpm · Core
28. **Torsades de Pointes (Polymorphic VT)** — Lead II · 215 bpm · Advanced
29. **Ventricular Fibrillation (VFib)** — Lead II · 0 bpm · Core
30. **Asystole (Flatline)** — Lead II · 0 bpm · Core

### Ischemia, Electrolytes & Channels (9)
31. **Acute STEMI (Convex ST Elevation)** — Lead II · 86 bpm · Core
32. **Subendocardial Ischemia / NSTEMI** — Lead V5 · 90 bpm · Intermediate
33. **Acute Pericarditis (Diffuse Concave ST↑)** — Lead II · 96 bpm · Intermediate
34. **Wellens Syndrome (Type A Biphasic T)** — Lead V2/V3 · 70 bpm · Advanced
35. **Hyperkalemia (Peaked T Waves)** — Lead V3 · 64 bpm · Intermediate
36. **Hypokalemia (Prominent U Waves)** — Lead V3 · 70 bpm · Intermediate
37. **Long QT Syndrome (Prolonged QTc)** — Lead II · 62 bpm · Intermediate
38. **Digoxin Effect (Scooped ST Depression)** — Lead V5 · 66 bpm · Intermediate
39. **Brugada Pattern (Type 1 Coved)** — Lead V1/V2 · 72 bpm · Advanced

---

## Adding a New ECG Pattern

1. Add the new slug to the `EcgLabId` union in `src/lib/ecg-lab-data.ts`.
2. Append its metadata object (name, category, lead, HR, SpO₂, intervals, criteria, pearl) to `ECG_LAB_PATTERNS`.
3. Add a matching `case "<slug>":` in `sampleEcgLabWaveform()` in `src/lib/ecg-lab-waveforms.ts` returning finite `{ ecg, pleth, isRPeak }`.
4. Add relevant keywords to the **ECG Lab** entry in `src/lib/study-search.ts`.
5. Run `npm run lint` and `npx tsc --noEmit` to verify exhaustiveness (TypeScript's `switch` will catch missing cases).

> **Educational reminder:** Waveforms are mathematically synthesized for academic study — not patient recordings or diagnostic references.
