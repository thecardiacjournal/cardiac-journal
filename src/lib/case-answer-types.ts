export interface CaseAnswerOption {
  label: "A" | "B" | "C" | "D" | "E";
  text: string;
}

export interface CaseAnswerRecord {
  id: string;
  /** Optional Google Drive file ID extracted from a URL or ID column */
  driveFileId: string | null;
  /** Raw filename/title/case identifier used to match media items */
  matchKeys: string[];
  /** Case label shown if useful (e.g. "Case 01") */
  caseLabel: string;
  /** Question prompt (primarily for Echo cases) */
  question: string;
  /** Multiple-choice options (primarily for Echo cases) */
  options: CaseAnswerOption[];
  /** 0-based index of the correct option when answer maps to A-E or exact option text */
  correctOptionIndex: number | null;
  /** Primary answer / diagnosis text */
  answer: string;
  /** Optional detailed explanation or findings */
  explanation: string;
  /** Optional clinical parameters (e.g., ECG Rate, Rhythm, PR, QRS, QTc, Echo View) */
  details: { label: string; value: string }[];
  /** Optional category / pathology tag */
  category: string;
  /** Optional difficulty label */
  difficulty: string;
}

export interface CaseAnswerDatabase {
  found: boolean;
  sourceLabel: string;
  records: CaseAnswerRecord[];
  categories: string[];
  difficulties: string[];
  error: string | null;
}

export function normalizeMatchKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\.(pdf|pptx?|docx?|xlsx?|csv|jpe?g|png|webp|gif|svg|mp4|mov|webm|m4v)$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Extracts normalized case number token like "ecg 1", "echo 12", "case 3"
 * so "ECG-01_AFib.png" reliably matches "ECG 1".
 */
function extractCaseToken(raw: string): string | null {
  const norm = normalizeMatchKey(raw);
  const match = norm.match(/\b(ecg|echo|case|q|question)\s*0*(\d+)\b/);
  if (!match) return null;
  return `${match[1]} ${Number(match[2])}`;
}

export function matchCaseAnswer(
  file: { id: string; name: string; displayName: string },
  records: CaseAnswerRecord[]
): CaseAnswerRecord | null {
  if (!records.length) return null;

  const fileId = file.id.trim();
  const normName = normalizeMatchKey(file.name);
  const normDisplay = normalizeMatchKey(file.displayName);
  const fileToken = extractCaseToken(file.displayName) ?? extractCaseToken(file.name);

  // 1. Exact Drive File ID match (highest confidence)
  for (const rec of records) {
    if (rec.driveFileId && rec.driveFileId === fileId) {
      return rec;
    }
  }

  // 2. Exact normalized filename or title match
  for (const rec of records) {
    for (const key of rec.matchKeys) {
      if (!key) continue;
      if (key === normName || key === normDisplay) {
        return rec;
      }
    }
  }

  // 3. Explicit case number token match (e.g., "ecg 4" == "ecg 04")
  if (fileToken) {
    const tokenMatches = records.filter((rec) =>
      rec.matchKeys.some((k) => extractCaseToken(k) === fileToken) ||
      (rec.caseLabel ? extractCaseToken(rec.caseLabel) === fileToken : false)
    );
    if (tokenMatches.length === 1) {
      return tokenMatches[0];
    }
  }

  // 4. Distinctive substring match (>= 6 chars)
  let best: { rec: CaseAnswerRecord; score: number } | null = null;
  for (const rec of records) {
    for (const key of rec.matchKeys) {
      if (key.length < 6) continue;
      if (normDisplay.includes(key) || key.includes(normDisplay)) {
        const score = Math.min(key.length, normDisplay.length);
        if (!best || score > best.score) {
          best = { rec, score };
        }
      }
    }
  }

  return best ? best.rec : null;
}
