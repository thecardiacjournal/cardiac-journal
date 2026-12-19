# Setup & Deployment Guide

This guide walks through running **The Cardiac Journal** locally, connecting your live content backends, and deploying to Vercel.

---

## 1. Local Development

### Requirements
- Node.js `20.x` or `22.x`
- npm `10+`
- Git

### Install & Run

```bash
git clone https://github.com/thecardiacjournal/cardiac-journal.git
cd cardiac-journal
npm install
cp .env.example .env.local
npm run dev
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000). Even without API keys, the Home monitor, **ECG Lab** (`/ecg-lab`), **Animation Lab** (`/animation-lab`), **Bedside Tools**, **About**, and **Disclaimer** pages work immediately.

---

## 2. Google Cloud API Setup (Free Tier)

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Go to **APIs & Services → Library** and enable:
   - **Google Drive API**
   - **Google Sheets API**
3. Go to **APIs & Services → Credentials → Create Credentials → API key**.
4. *(Recommended)* Restrict the key to **Google Drive API** and **Google Sheets API** only.
5. Make sure every content folder and spreadsheet you connect is shared as **"Anyone with the link → Viewer"**.

---

## 3. Environment Variables

Set these in `.env.local` for local dev and in **Vercel → Project Settings → Environment Variables** for production:

| Variable | Alternate Alias | Description |
| :--- | :---: | :--- |
| `GOOGLE_DRIVE_API_KEY` | `drivelink` | Server-side Google Drive API v3 key. |
| `GOOGLE_SHEETS_API_KEY` | `spsheet` | Server-side Google Sheets API v4 key (falls back to Drive key). |
| `GOOGLE_SHEET_QUIZ_URL` | — | Main spreadsheet URL or ID for MCQ questions (tab `Questions`). |
| `GOOGLE_SHEET_QUIZ_TAB` | — | Override tab name for MCQs (defaults to `Questions`). |
| `GOOGLE_SHEET_VIDEOS_URL` | — | Optional separate spreadsheet URL/ID for video lectures. |
| `GOOGLE_SHEET_VIDEOS_TAB` | — | Override tab name for videos (defaults to `Videos`). |
| `GOOGLE_SHEET_ECG_URL` | — | Optional override for the ECG Answer Manager spreadsheet. |
| `GOOGLE_SHEET_ECG_TAB` | — | Optional tab override for ECG answers. |
| `GOOGLE_SHEET_ECHO_URL` | — | Optional override for the Echo Case Database spreadsheet. |
| `GOOGLE_SHEET_ECHO_TAB` | — | Optional tab override for Echo answers. |
| `DRIVE_REVALIDATE_SECRET` | — | Secret token protecting `POST /api/drive/sync`. |

> **Never commit `.env.local`** or prefix server keys with `NEXT_PUBLIC_`.

---

## 4. Expected Spreadsheet Schemas

### A. Question Bank (`Questions` tab)
| Required Columns | Optional Columns |
| :--- | :--- |
| `Question`, `Option A`, `Option B`, `Option C`, `Option D`, `Answer` | `Subject`, `Topic`, `Year`, `Difficulty`, `Explanation` |

### B. Video Lectures (`Videos` tab)
| Required Columns | Optional Columns |
| :--- | :--- |
| `Title`, `YouTube URL` | `Section`, `Subject`, `Year`, `Duration`, `Description` |

### C. ECG Answer Manager
| Columns |
| :--- |
| `ECG Number`, `Diagnosis` *(answers-only; no MCQ options are displayed in ECG Library)* |

### D. Echo Case Database
| Columns |
| :--- |
| `Question`, `Option A`, `Option B`, `Option C`, `Option D`, `Correct Answer` *(optional `Case Number` column supported)* |

> When `Case Number` is omitted, rows automatically map in order (`Echo1`, `Echo2`, …).

---

## 5. Caching & Instant Refresh

All Drive and Sheets requests use **Next.js 16 `use cache`** with `cacheLife("hours")` and the cache tag `drive-content`.

- **Check live health status:**
  ```bash
  curl https://cardiac-journal.vercel.app/api/drive/sync
  ```
- **Force immediate cache refresh after uploading files or editing sheets:**
  ```bash
  curl -X POST https://cardiac-journal.vercel.app/api/drive/sync \
    -H "x-sync-secret: YOUR_DRIVE_REVALIDATE_SECRET"
  ```
- **Refresh a single folder:**
  ```bash
  curl -X POST https://cardiac-journal.vercel.app/api/drive/sync \
    -H "x-sync-secret: YOUR_DRIVE_REVALIDATE_SECRET" \
    -H "Content-Type: application/json" \
    -d '{"folderId":"<FOLDER_ID>"}'
  ```

---

## 6. Deploying to Vercel

1. Push your branch to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Framework preset: **Next.js** (auto-detected).
4. Add `drivelink` / `GOOGLE_DRIVE_API_KEY` and `spsheet` / `GOOGLE_SHEETS_API_KEY` (and optional sheet URLs / `DRIVE_REVALIDATE_SECRET`) under **Environment Variables → Production**.
5. Deploy! Every subsequent push to `main` triggers an automatic production build and deployment.

---

## 7. Troubleshooting

| Symptom | Fix |
| :--- | :--- |
| `GET /api/drive/sync` shows `configured: false` | Set `GOOGLE_DRIVE_API_KEY` or `drivelink` and redeploy. |
| `sheetsApiConfigured: false` | Set `GOOGLE_SHEETS_API_KEY` or `spsheet` and ensure **Google Sheets API** is enabled. |
| Case answers return "being finalized" | Verify sheet sharing is *"Anyone with the link → Viewer"*, headers match above, and trigger `POST /api/drive/sync`. |
| Local `npm run build` fails on Windows SWC policy | Use `npm run lint` and `npx tsc --noEmit` locally; CI (Ubuntu) and Vercel build cleanly. |
