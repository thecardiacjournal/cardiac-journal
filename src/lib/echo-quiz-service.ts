import { cacheLife, cacheTag } from "next/cache";
import { CASE_SPREADSHEET_IDS } from "./drive-config";
import {
  buildDriveImageUrls,
  buildYouTubeEmbedUrl,
  formatEchoCaseNumber,
  isPublishedStatus,
  normalizeMediaType,
  resolveVideoAspectRatio,
} from "./echo-media-helper";
import type {
  EchoAspectRatio,
  EchoQuizListResult,
  EchoQuizRecord,
  PublicEchoQuiz,
} from "./echo-quiz-types";
import { extractSpreadsheetId, getSheetsApiKey } from "./sheets";

const DEFAULT_TAB = "Sheet1";

function getEchoLibrarySpreadsheetId(): string {
  const envOverride =
    process.env.GOOGLE_SHEET_ECHO_LIBRARY_URL?.trim() ||
    process.env.GOOGLE_SHEET_ECHO_LIBRARY_ID?.trim();
  if (envOverride) {
    return extractSpreadsheetId(envOverride) ?? CASE_SPREADSHEET_IDS.echoLibrarySheet;
  }
  return CASE_SPREADSHEET_IDS.echoLibrarySheet;
}

function getEchoLibraryTab(): string {
  return process.env.GOOGLE_SHEET_ECHO_LIBRARY_TAB?.trim() || DEFAULT_TAB;
}

/**
 * Detects YouTube Shorts / vertical 9:16 videos via YouTube's public oEmbed endpoint
 * (zero API key required). Falls back gracefully to "16:9" if unavailable or unlisted.
 */
async function detectYouTubeAspectRatio(
  youtubeId: string,
  explicitShort: boolean
): Promise<EchoAspectRatio> {
  if (explicitShort) return "9:16";

  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
      `https://www.youtube.com/watch?v=${youtubeId}`
    )}&format=json`;
    const res = await fetch(oembedUrl, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) return "16:9";
    const data = (await res.json()) as {
      width?: number;
      height?: number;
      thumbnail_width?: number;
      thumbnail_height?: number;
    };
    if (
      typeof data.width === "number" &&
      typeof data.height === "number" &&
      data.height > data.width
    ) {
      return "9:16";
    }
    return resolveVideoAspectRatio(explicitShort, data.width, data.height);
  } catch {
    return "16:9";
  }
}

/**
 * Fetches exact columns A:F directly from Google Sheets API v4 with short-lived
 * Next.js 16 cache (`minutes` profile) so newly published rows appear automatically
 * without editing code or redeploying.
 */
async function fetchEchoLibraryRows(): Promise<{
  configured: boolean;
  rows: string[][];
  error: string | null;
}> {
  const apiKey = getSheetsApiKey();
  const spreadsheetId = getEchoLibrarySpreadsheetId();
  const tabName = getEchoLibraryTab();

  if (!apiKey) {
    return {
      configured: false,
      rows: [],
      error: null,
    };
  }

  try {
    const encodedRange = encodeURIComponent(`${tabName}!A1:F1000`);
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodedRange}?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url, { signal: AbortSignal.timeout(8_000) });
    if (!res.ok) {
      throw new Error(
        `Unable to load Echo Library right now (HTTP ${res.status}).`
      );
    }

    const data = (await res.json()) as { values?: string[][] };
    const rows = (data.values ?? []).map((row) =>
      row.map((cell) =>
        typeof cell === "string" ? cell.trim() : String(cell ?? "").trim()
      )
    );
    return { configured: true, rows, error: null };
  } catch (err) {
    return {
      configured: true,
      rows: [],
      error:
        err instanceof Error
          ? err.message
          : "Unable to load Echo Library data.",
    };
  }
}

/**
 * Validates rows against the exact required schema:
 *   A: Quiz_ID | B: Media_Type | C: Media_ID | D: Question | E: Answer | F: Status
 * Filters strictly to Status == "Published" (case-insensitive).
 */
export async function parseEchoLibraryRows(
  rows: string[][],
  options?: { detectAspect?: boolean }
): Promise<EchoQuizRecord[]> {
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase().trim());
  const quizIdCol = headers.indexOf("quiz_id") !== -1 ? headers.indexOf("quiz_id") : 0;
  const mediaTypeCol =
    headers.indexOf("media_type") !== -1 ? headers.indexOf("media_type") : 1;
  const mediaIdCol = headers.indexOf("media_id") !== -1 ? headers.indexOf("media_id") : 2;
  const questionCol = headers.indexOf("question") !== -1 ? headers.indexOf("question") : 3;
  const answerCol = headers.indexOf("answer") !== -1 ? headers.indexOf("answer") : 4;
  const statusCol = headers.indexOf("status") !== -1 ? headers.indexOf("status") : 5;

  const publishedRaw: {
    index: number;
    quizId: string;
    mediaType: "video" | "image";
    rawMediaId: string;
    question: string;
    answer: string;
    status: string;
  }[] = [];

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const status = r[statusCol] ?? "";
    if (!isPublishedStatus(status)) continue;

    const quizId = (r[quizIdCol] ?? "").trim();
    const mediaType = normalizeMediaType(r[mediaTypeCol] ?? "");
    const rawMediaId = (r[mediaIdCol] ?? "").trim();
    const question = (r[questionCol] ?? "").trim() || "Diagnose Echo";
    const answer = (r[answerCol] ?? "").trim();

    if (!quizId || !mediaType || !answer) continue;

    publishedRaw.push({
      index: publishedRaw.length + 1,
      quizId,
      mediaType,
      rawMediaId,
      question,
      answer,
      status,
    });
  }

  const detectAspect = options?.detectAspect ?? true;

  return Promise.all(
    publishedRaw.map(async (item) => {
      if (item.mediaType === "video") {
        const yt = buildYouTubeEmbedUrl(item.rawMediaId);
        const aspectRatio =
          yt.youtubeId && detectAspect
            ? await detectYouTubeAspectRatio(yt.youtubeId, yt.explicitShort)
            : resolveVideoAspectRatio(yt.explicitShort);

        return {
          quizId: item.quizId,
          caseNumber: formatEchoCaseNumber(item.quizId, item.index),
          mediaType: "video" as const,
          mediaId: yt.youtubeId ?? item.rawMediaId,
          question: item.question,
          answer: item.answer,
          status: item.status,
          aspectRatio,
          embedUrl: yt.embedUrl,
          imageUrl: null,
          fallbackImageUrl: null,
        };
      }

      const drive = buildDriveImageUrls(item.rawMediaId);
      return {
        quizId: item.quizId,
        caseNumber: formatEchoCaseNumber(item.quizId, item.index),
        mediaType: "image" as const,
        mediaId: drive.fileId ?? item.rawMediaId,
        question: item.question,
        answer: item.answer,
        status: item.status,
        aspectRatio: "16:9" as const,
        embedUrl: null,
        imageUrl: drive.imageUrl,
        fallbackImageUrl: drive.fallbackImageUrl,
      };
    })
  );
}

/**
 * Strips the Answer field before sending quizzes to client code.
 */
export function toPublicEchoQuiz(record: EchoQuizRecord): PublicEchoQuiz {
  return {
    quizId: record.quizId,
    caseNumber: record.caseNumber,
    mediaType: record.mediaType,
    mediaId: record.mediaId,
    question: record.question,
    aspectRatio: record.aspectRatio,
    embedUrl: record.embedUrl,
    imageUrl: record.imageUrl,
    fallbackImageUrl: record.fallbackImageUrl,
  };
}

/**
 * Cached server-only loader for full EchoQuizRecords (including answers).
 * Uses Next.js 16 `use cache` (`minutes` profile) so new Published rows in
 * Echo_Library appear automatically without redeploying.
 */
export async function getPublishedEchoQuizRecords(): Promise<{
  configured: boolean;
  records: EchoQuizRecord[];
  error: string | null;
  fetchedAt: string;
}> {
  "use cache";
  // Balanced peak-hour profile: cuts Vercel regenerations ~15× vs 1-minute polling,
  // while still auto-refreshing newly published rows every ~15 minutes (or instantly
  // via POST /api/drive/sync).
  cacheLife({ stale: 300, revalidate: 900, expire: 86_400 });
  cacheTag("echo-quiz", "sheet-data", "drive-content");

  const fetchedAt = new Date().toISOString();
  const { configured, rows, error } = await fetchEchoLibraryRows();

  if (!configured || error) {
    return { configured, records: [], error, fetchedAt };
  }

  const records = await parseEchoLibraryRows(rows, { detectAspect: true });
  return { configured: true, records, error: null, fetchedAt };
}

/**
 * Returns answer-free published quizzes ready for page SSR and GET /api/echo-quiz.
 */
export async function getPublicEchoQuizzes(): Promise<EchoQuizListResult> {
  const res = await getPublishedEchoQuizRecords();
  const items = res.records.map(toPublicEchoQuiz);
  return {
    configured: res.configured,
    items,
    totalPublished: items.length,
    error: res.error,
    fetchedAt: res.fetchedAt,
  };
}

/**
 * Looks up a single Published quiz answer on the server (used by POST /api/echo-quiz/answer).
 */
export async function getEchoQuizAnswer(quizId: string): Promise<{
  found: boolean;
  quizId: string;
  answer: string;
}> {
  const target = quizId.trim().toLowerCase();
  if (!target) return { found: false, quizId, answer: "" };

  const res = await getPublishedEchoQuizRecords();
  const matched = res.records.find((r) => r.quizId.toLowerCase() === target);
  if (!matched) {
    return { found: false, quizId, answer: "" };
  }

  return {
    found: true,
    quizId: matched.quizId,
    answer: matched.answer,
  };
}
