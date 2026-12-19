import { extractYouTubeId } from "./youtube";
import type { EchoAspectRatio, EchoMediaType } from "./echo-quiz-types";

/**
 * Extracts a clean Google Drive file ID from either a full Drive URL or a raw ID.
 */
export function extractDriveFileId(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;

  // Raw Drive file IDs are typically 20+ URL-safe characters
  if (/^[a-zA-Z0-9_-]{18,}$/.test(value)) {
    return value;
  }

  const fileMatch = value.match(/\/file\/d\/([a-zA-Z0-9_-]{18,})/);
  if (fileMatch?.[1]) return fileMatch[1];

  const openMatch = value.match(/[?&]id=([a-zA-Z0-9_-]{18,})/);
  if (openMatch?.[1]) return openMatch[1];

  const lh3Match = value.match(/googleusercontent\.com\/d\/([a-zA-Z0-9_-]{18,})/);
  if (lh3Match?.[1]) return lh3Match[1];

  return null;
}

/**
 * Detects whether a raw YouTube value explicitly points to a Shorts URL.
 */
export function isExplicitYouTubeShort(raw: string): boolean {
  return /youtube\.com\/shorts\//i.test(raw.trim());
}

/**
 * Normalizes Media_Type from Google Sheets (case-insensitive).
 * Only "video" and "image" are supported.
 */
export function normalizeMediaType(raw: string): EchoMediaType | null {
  const cleaned = raw.trim().toLowerCase();
  if (cleaned === "video") return "video";
  if (cleaned === "image") return "image";
  return null;
}

/**
 * Builds privacy-enhanced embed URL for standard, Shorts, and Unlisted YouTube videos.
 */
export function buildYouTubeEmbedUrl(rawMediaId: string): {
  youtubeId: string | null;
  embedUrl: string | null;
  explicitShort: boolean;
} {
  const youtubeId = extractYouTubeId(rawMediaId);
  if (!youtubeId) {
    return { youtubeId: null, embedUrl: null, explicitShort: false };
  }

  const explicitShort = isExplicitYouTubeShort(rawMediaId);
  const embedUrl = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?rel=0&modestbranding=1&playsinline=1`;

  return { youtubeId, embedUrl, explicitShort };
}

/**
 * Builds responsive Google Drive image URLs with fallback (no private API key in URL).
 * Primary uses Drive's public thumbnail endpoint; fallback uses lh3 direct CDN.
 */
export function buildDriveImageUrls(rawMediaId: string): {
  fileId: string | null;
  imageUrl: string | null;
  fallbackImageUrl: string | null;
} {
  const fileId = extractDriveFileId(rawMediaId);
  if (!fileId) {
    return { fileId: null, imageUrl: null, fallbackImageUrl: null };
  }

  const encoded = encodeURIComponent(fileId);
  return {
    fileId,
    imageUrl: `https://drive.google.com/thumbnail?id=${encoded}&sz=w1200`,
    fallbackImageUrl: `https://lh3.googleusercontent.com/d/${encoded}=w1200`,
  };
}

/**
 * Formats Quiz_ID (e.g. "Echo001") into a clean display label ("Echo Case 001").
 */
export function formatEchoCaseNumber(quizId: string, fallbackIndex: number): string {
  const cleaned = quizId.trim();
  const match = cleaned.match(/echo\s*0*(\d+)/i);
  if (match?.[1]) {
    return `Echo Case ${match[1].padStart(3, "0")}`;
  }
  return cleaned || `Echo Case ${String(fallbackIndex).padStart(3, "0")}`;
}

/**
 * Resolves initial aspect ratio from YouTube metadata dimensions or URL clue.
 */
export function resolveVideoAspectRatio(
  explicitShort: boolean,
  width?: number,
  height?: number
): EchoAspectRatio {
  if (explicitShort) return "9:16";
  if (
    typeof width === "number" &&
    typeof height === "number" &&
    width > 0 &&
    height > 0 &&
    height > width
  ) {
    return "9:16";
  }
  return "16:9";
}

/**
 * Case-insensitive Status validation — only "Published" rows appear on the website.
 */
export function isPublishedStatus(raw: string): boolean {
  return raw.trim().toLowerCase() === "published";
}
