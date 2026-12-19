# Contributing to The Cardiac Journal

Thank you for your interest in improving **The Cardiac Journal**! Every contribution — bug fixes, new synthesized ECG patterns, 3D cardiology modules, accessibility polish, or academic content accuracy fixes — helps cardiac care technology students learn better.

---

## Code of Conduct

By participating in this project, you agree to abide by our [Code of Conduct](./CODE_OF_CONDUCT.md).

---

## Ways to Contribute

- **Report bugs** or UI/responsive glitches via [Issue Templates](./.github/ISSUE_TEMPLATE).
- **Suggest ECG patterns, 3D modules, or academic improvements** with clear clinical references.
- **Submit Pull Requests** for bug fixes, performance improvements, docs, or new features.
- **Improve accessibility** (ARIA labels, contrast across Light / Dark / Red Grid themes, keyboard shortcuts).

---

## Development Workflow

1. **Fork & clone** the repository:
   ```bash
   git clone https://github.com/<your-username>/cardiac-journal.git
   cd cardiac-journal
   npm install
   ```
2. **Create a feature branch** from `main`:
   ```bash
   git checkout -b feat/short-description
   ```
   Use clear prefixes: `feat/`, `fix/`, `docs/`, `perf/`, `refactor/`, `chore/`.
3. **Make focused changes** following project conventions:
   - Check `AGENTS.md` before changing Next.js 16 APIs or conventions.
   - Use CSS custom properties (`src/app/globals.css`) so every component looks great in **Light**, **Dark**, and **Red Grid** themes.
   - Keep animations GPU-friendly (`transform`, `opacity`, offscreen canvas caching, `IntersectionObserver` + `visibilitychange` auto-pause) and respect `prefers-reduced-motion`.
   - Never expose backend API keys, spreadsheet IDs, or case answers in client components or initial HTML.
   - Keep student-facing copy free of backend infrastructure jargon.
   - Never include patient-identifiable data (PHI) in code, issues, or PRs.
4. **Verify before pushing:**
   ```bash
   npm run lint
   npx tsc --noEmit
   npm run build
   ```
   *(On Windows, if Application Control blocks the local native SWC binary during `next build`, ensure `npm run lint` and `npx tsc --noEmit` pass cleanly — GitHub Actions CI runs the full build on Ubuntu.)*
5. **Commit cleanly** using [Conventional Commits](https://www.conventionalcommits.org/) style:
   - `feat: add pericarditis pattern to ECG Lab`
   - `fix: clamp 3D valve labels on narrow viewports`
   - `docs: update environment variable table`
6. **Open a Pull Request** using the PR template and describe what changed and how you tested it.

---

## Adding a New ECG Lab Pattern

See [`docs/ECG_LAB.md`](./docs/ECG_LAB.md#adding-a-new-ecg-pattern) for the step-by-step checklist.

---

## Review Checklist

- [ ] Works cleanly in **Light**, **Dark**, and **Red Grid** themes
- [ ] Responsive on mobile (`375px`), tablet (`768px`), and desktop (`1024px+` / `1280px+`)
- [ ] Zero new ESLint errors or warnings (`npm run lint`)
- [ ] Zero TypeScript errors (`npx tsc --noEmit`)
- [ ] No secrets, `.env.local`, or unredacted patient data included
- [ ] Docs updated if routes, env vars, or patterns changed

Thank you for helping advance cardiac learning!
