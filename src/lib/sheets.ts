import { cacheLife, cacheTag } from "next/cache";

/**
 * Resolves the Google Sheets API v4 key from Vercel / .env.local.
 * Accepts a dedicated Sheets key or reuses the Google Drive key
 * if Google Sheets API is enabled on the same Google Cloud key.
 */
export function getSheetsApiKey(): string | null {
  const key =
    process.env.GOOGLE_SHEETS_API_KEY?.trim() ||
    process.env.SHEETS_API_KEY?.trim() ||
    process.env.spsheet?.trim() ||
    process.env.GOOGLE_DRIVE_API_KEY?.trim() ||
    process.env.drivelink?.trim() ||
    "";
  return key ? key : null;
}

/**
 * Extracts a Google Spreadsheet ID from either a full Sheets URL or a raw ID.
 */
export function extractSpreadsheetId(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;

  const match = value.match(/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (match?.[1]) return match[1];

  if (/^[a-zA-Z0-9_-]{20,}$/.test(value)) {
    return value;
  }

  return null;
}

/**
 * Returns the configured main spreadsheet source (URL or ID).
 */
export function getQuizSheetSource(): string {
  return (
    process.env.GOOGLE_SHEET_QUIZ_URL?.trim() ||
    process.env.GOOGLE_SHEET_QUIZ_ID?.trim() ||
    process.env.GOOGLE_SHEET_ID?.trim() ||
    ""
  );
}

/**
 * Returns the configured video sheet source (defaults to the main sheet so
 * you can keep MCQs on one tab and YouTube videos on a "Videos" tab).
 */
export function getVideosSheetSource(): string {
  return (
    process.env.GOOGLE_SHEET_VIDEOS_URL?.trim() ||
    process.env.GOOGLE_SHEET_VIDEOS_ID?.trim() ||
    getQuizSheetSource()
  );
}

export function getSheetGid(raw: string): string | null {
  const match = raw.match(/gid=([0-9]+)/);
  return match?.[1] ?? null;
}

/**
 * Fetches raw 2D cell rows via Google Sheets API v4.
 * Cached with Next.js 16 `use cache` (`minutes` profile) and tagged
 * with `drive-content` so POST /api/drive/sync refreshes sheets too.
 */
export async function fetchSheetValuesApi(
  spreadsheetId: string,
  range: string,
  apiKey: string
): Promise<string[][]> {
  "use cache";
  cacheLife("hours");
  cacheTag("sheet-data", "drive-content", `sheet-${spreadsheetId}`);

  const encodedRange = encodeURIComponent(range);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodedRange}?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, { signal: AbortSignal.timeout(8_000) });
  if (!res.ok) {
    throw new Error(
      `Google Sheets API returned HTTP ${res.status} for range "${range}". Verify the API key has Google Sheets API enabled and the sheet is shared as "Anyone with the link can view".`
    );
  }

  const data = (await res.json()) as { values?: string[][] };
  return (data.values ?? []).map((row) =>
    row.map((cell) => (typeof cell === "string" ? cell.trim() : String(cell ?? "").trim()))
  );
}
