# Security Policy

Thank you for helping keep **The Cardiac Journal** and its students safe.

---

## Supported Versions

Only the latest deployed `main` branch receives security updates and fixes.

| Branch / Version | Supported |
| :--- | :---: |
| `main` (production) | ✅ Yes |
| Older commits / forks | ❌ No |

---

## Security Architecture Highlights

- **Server-only credentials:** API keys (`GOOGLE_DRIVE_API_KEY` / `drivelink`, `GOOGLE_SHEETS_API_KEY` / `spsheet`, `DRIVE_REVALIDATE_SECRET`) are strictly server-side and never prefixed with `NEXT_PUBLIC_`.
- **Protected answer reveal:** ECG and Echo case answers are never embedded in page HTML, RSC props, or client bundles; they are fetched only on demand via `POST /api/case-answer` with `Cache-Control: no-store`.
- **Fail-closed cache invalidation:** `POST /api/drive/sync` returns `503` if `DRIVE_REVALIDATE_SECRET` is unset and `401` on invalid tokens.
- **No patient data (PHI):** All cases must be anonymized and all waveforms in ECG Lab are mathematically synthesized.

---

## Reporting a Vulnerability

If you discover a security vulnerability (such as leaked credentials, answer exposure, XSS, injection, or unauthorized endpoint access):

1. **Please do NOT open a public GitHub Issue** with exploit details or exposed secrets.
2. Email the maintainers directly at **contact@thecardiacjournal.edu** — or use GitHub's **Private Vulnerability Reporting** under the **Security** tab of this repository if enabled.
3. Include:
   - A clear description of the issue and potential impact
   - Steps to reproduce or a minimal proof of concept
   - Affected file paths, routes, or headers

### What to Expect
- **Acknowledgment:** Within 72 hours.
- **Triage & fix timeline:** Critical issues are prioritized immediately; standard issues are addressed in the next release cycle.
- **Disclosure:** Once a fix is deployed, we are happy to credit reporters (unless you prefer to remain anonymous).
