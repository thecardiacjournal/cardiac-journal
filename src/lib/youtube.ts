import { cacheLife, cacheTag } from "next/cache";
import { isAllowedHttpsUrl } from "./rate-limit";
import {
  extractSpreadsheetId,
  fetchSheetValuesApi,
  getSheetsApiKey,
  getVideosSheetSource,
} from "./sheets";

export interface YouTubeVideoItem {
  id: string;
  youtubeId: string;
  title: string;
  section: string;
  subject: string;
  year: string;
  duration: string;
  description: string;
  thumbnailUrl: string;
  embedUrl: string;
}

export interface VideoLibraryResult {
  configured: boolean;
  sourceLabel: string;
  items: YouTubeVideoItem[];
  sections: string[];
  error: string | null;
}

/**
 * Extracts an 11-character YouTube video ID from standard watch, short,
 * embed, live, or youtu.be URLs, or from a raw ID.
 */
export function extractYouTubeId(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;

  if (/^[a-zA-Z0-9_-]{11}$/.test(value)) {
    return value;
  }

  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      const v = url.searchParams.get("v");
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;

      const parts = url.pathname.split("/").filter(Boolean);
      const markerIdx = parts.findIndex((p) =>
        ["embed", "shorts", "live", "v"].includes(p)
      );
      if (markerIdx !== -1) {
        const candidate = parts[markerIdx + 1];
        if (candidate && /^[a-zA-Z0-9_-]{11}$/.test(candidate)) return candidate;
      }
    }
  } catch {
    const fallback = value.match(
      /(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([a-zA-Z0-9_-]{11})/
    );
    if (fallback?.[1]) return fallback[1];
  }

  return null;
}

function findColumn(headers: string[], candidates: string[]): number {
  for (const candidate of candidates) {
    const exact = headers.findIndex((h) => h === candidate);
    if (exact !== -1) return exact;
  }
  for (const candidate of candidates) {
    if (candidate.length < 3) continue;
    const partial = headers.findIndex((h) => h.includes(candidate));
    if (partial !== -1) return partial;
  }
  return -1;
}

function parseCsvRows(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n") {
      row.push(field.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((c) => c.length > 0)) rows.push(row);
  }
  return rows;
}

function buildVideoItems(rows: string[][]): YouTubeVideoItem[] {
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.toLowerCase().trim());

  const urlCol = findColumn(headers, [
    "youtube url",
    "youtube link",
    "youtube",
    "video url",
    "video link",
    "video id",
    "url",
    "link",
  ]);
  const titleCol = findColumn(headers, ["title", "name", "video title", "topic"]);
  const sectionCol = findColumn(headers, [
    "section",
    "category",
    "library",
    "type",
    "page",
  ]);
  const subjectCol = findColumn(headers, ["subject", "paper"]);
  const yearCol = findColumn(headers, ["year", "level"]);
  const durationCol = findColumn(headers, ["duration", "length", "time"]);
  const descCol = findColumn(headers, ["description", "notes", "summary"]);

  if (urlCol === -1) {
    throw new Error(
      'Could not find a YouTube URL column in the Videos sheet. Expected headers like: Title, YouTube URL, Section, Subject, Year, Duration, Description.'
    );
  }

  const items: YouTubeVideoItem[] = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const youtubeId = extractYouTubeId(r[urlCol] ?? "");
    if (!youtubeId) continue;

    const title = (titleCol !== -1 ? r[titleCol] : "") || `Cardiology Video ${i}`;
    const section = (sectionCol !== -1 ? r[sectionCol] : "") || "General";
    const subject = (subjectCol !== -1 ? r[subjectCol] : "") || "";
    const year = (yearCol !== -1 ? r[yearCol] : "") || "";
    const duration = (durationCol !== -1 ? r[durationCol] : "") || "";
    const description = (descCol !== -1 ? r[descCol] : "") || "";

    items.push({
      id: `yt-${i}-${youtubeId}`,
      youtubeId,
      title,
      section,
      subject,
      year,
      duration,
      description,
      thumbnailUrl: `https://i.ytimg.com/vi/${encodeURIComponent(youtubeId)}/hqdefault.jpg`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?rel=0&modestbranding=1&playsinline=1`,
    });
  }

  return items;
}

/**
 * Loads YouTube video metadata from a Google Sheet ("Videos" tab by default)
 * using Google Sheets API v4 when a key is configured, or public CSV export.
 * Videos stay hosted on your main YouTube channel and play embedded on the website.
 */
export async function getYouTubeVideos(options?: {
  sectionFilter?: string;
}): Promise<VideoLibraryResult> {
  "use cache";
  cacheLife("hours");
  cacheTag("sheet-videos", "sheet-data", "drive-content");

  const rawSource = getVideosSheetSource();
  const spreadsheetId = extractSpreadsheetId(rawSource);
  const apiKey = getSheetsApiKey();
  const tabName = process.env.GOOGLE_SHEET_VIDEOS_TAB?.trim() || "Videos";

  if (!rawSource) {
    return {
      configured: false,
      sourceLabel: "Not connected",
      items: [],
      sections: [],
      error: null,
    };
  }

  try {
    let rows: string[][] = [];

    if (apiKey && spreadsheetId) {
      rows = await fetchSheetValuesApi(spreadsheetId, `${tabName}!A1:Z1000`, apiKey);
    } else if (
      (rawSource.includes("output=csv") || rawSource.includes("tqx=out:csv")) &&
      isAllowedHttpsUrl(rawSource, ["docs.google.com"])
    ) {
      const res = await fetch(rawSource, { signal: AbortSignal.timeout(8_000) });
      if (!res.ok) {
        throw new Error(`Videos CSV returned HTTP ${res.status}.`);
      }
      rows = parseCsvRows(await res.text());
    } else if (spreadsheetId) {
      const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tabName)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(8_000) });
      if (!res.ok) {
        throw new Error(`Videos sheet tab "${tabName}" returned HTTP ${res.status}.`);
      }
      rows = parseCsvRows(await res.text());
    } else {
      throw new Error("Invalid GOOGLE_SHEET_VIDEOS_URL / GOOGLE_SHEET_ID value.");
    }

    const allItems = buildVideoItems(rows);
    const filterTerm = options?.sectionFilter?.trim().toLowerCase();
    const filtered = filterTerm
      ? allItems.filter((item) => {
          const hay = `${item.section} ${item.subject} ${item.title}`.toLowerCase();
          return hay.includes(filterTerm);
        })
      : allItems;

    const sections = Array.from(
      new Set(filtered.map((item) => item.section).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    return {
      configured: true,
      sourceLabel: apiKey ? "Google Sheets API (Videos)" : "Google Sheets CSV (Videos)",
      items: filtered,
      sections,
      error: null,
    };
  } catch (err) {
    return {
      configured: true,
      sourceLabel: "Videos sheet error",
      items: [],
      sections: [],
      error:
        err instanceof Error
          ? err.message
          : "Unable to load YouTube videos from Google Sheets.",
    };
  }
}
