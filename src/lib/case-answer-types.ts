export interface CaseAnswerOption {
  label: "A" | "B" | "C" | "D" | "E";
  text: string;
}

/**
 * Public, answer-free metadata sent with the initial page render.
 * Answers, explanations, and correctOptionIndex are NEVER sent until the
 * student clicks "View answer" and calls POST /api/case-answer.
 */
export interface PublicCaseMeta {
  fileId: string;
  caseLabel: string;
  question: string;
  options: CaseAnswerOption[];
  category: string;
  difficulty: string;
  hasAnswer: boolean;
}

/**
 * Revealed answer payload returned strictly by POST /api/case-answer.
 */
export interface RevealedCaseAnswer {
  found: boolean;
  answer: string;
  correctOptionIndex: number | null;
  explanation: string;
  details: { label: string; value: string }[];
  isCorrect: boolean | null;
}

/**
 * Full server-side record (never serialized directly to client components).
 */
export interface CaseAnswerRecord {
  id: string;
  driveFileId: string | null;
  matchKeys: string[];
  caseLabel: string;
  question: string;
  options: CaseAnswerOption[];
  correctOptionIndex: number | null;
  answer: string;
  explanation: string;
  details: { label: string; value: string }[];
  category: string;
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
    const tokenMatches = records.filter(
      (rec) =>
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

export function toPublicCaseMeta(
  fileId: string,
  record: CaseAnswerRecord
): PublicCaseMeta {
  return {
    fileId,
    caseLabel: record.caseLabel,
    question: record.question,
    options: record.options,
    category: record.category,
    difficulty: record.difficulty,
    hasAnswer: Boolean(
      record.answer || record.explanation || record.details.length > 0
    ),
  };
}
