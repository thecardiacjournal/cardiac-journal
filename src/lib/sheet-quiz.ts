import { cacheLife, cacheTag } from "next/cache";
import { MOCK_TESTS, type QuizQuestion } from "@/content/quizzes";
import { isAllowedHttpsUrl } from "./rate-limit";
import {
  extractSpreadsheetId,
  fetchSheetValuesApi,
  getQuizSheetSource,
  getSheetsApiKey,
} from "./sheets";

export interface BankQuestion extends QuizQuestion {
  year: string;
  subject: string;
  difficulty: string;
  source: "sheet" | "builtin";
}

export interface QuestionBankResult {
  configured: boolean;
  sourceLabel: string;
  totalQuestions: number;
  years: string[];
  subjects: string[];
  questions: BankQuestion[];
  error: string | null;
}

/**
 * Extracts a Google Sheets CSV export URL from either:
 * - A full Google Sheets URL (`https://docs.google.com/spreadsheets/d/<ID>/...`)
 * - A raw spreadsheet ID
 * - A direct published-to-web CSV URL (`.../pub?output=csv`)
 */
function resolveCsvUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;

  if (value.includes("output=csv") || value.includes("tqx=out:csv") || value.endsWith(".csv")) {
    return value;
  }

  const sheetMatch = value.match(/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (sheetMatch?.[1]) {
    const id = sheetMatch[1];
    const gidMatch = value.match(/gid=([0-9]+)/);
    const gid = gidMatch?.[1];
    const base = `https://docs.google.com/spreadsheets/d/${id}/export?format=csv`;
    return gid ? `${base}&gid=${gid}` : base;
  }

  if (/^[a-zA-Z0-9_-]{20,}$/.test(value)) {
    return `https://docs.google.com/spreadsheets/d/${value}/export?format=csv`;
  }

  return null;
}

/**
 * Standards-compliant CSV parser handling quoted fields, escaped quotes (""),
 * embedded commas, and multi-line cells (common in Google Sheets).
 */
function parseCsv(text: string): string[][] {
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
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.length > 0));
}

function findColumn(headers: string[], candidates: string[]): number {
  for (const cand of candidates) {
    const idx = headers.findIndex((h) => h === cand);
    if (idx !== -1) return idx;
  }
  for (const cand of candidates) {
    if (cand.length < 3) continue;
    const idx = headers.findIndex((h) => h.includes(cand));
    if (idx !== -1) return idx;
  }
  return -1;
}

function resolveCorrectIndex(
  rawAnswer: string,
  options: [string, string, string, string]
): 0 | 1 | 2 | 3 | null {
  const ans = rawAnswer.trim();
  if (!ans) return null;

  const upper = ans.toUpperCase().replace(/^OPTION\s*/i, "").replace(/[).:]/g, "").trim();
  if (upper === "A" || upper === "1") return 0;
  if (upper === "B" || upper === "2") return 1;
  if (upper === "C" || upper === "3") return 2;
  if (upper === "D" || upper === "4") return 3;

  const lower = ans.toLowerCase();
  const exactIdx = options.findIndex((opt) => opt.toLowerCase() === lower);
  if (exactIdx !== -1) return exactIdx as 0 | 1 | 2 | 3;

  return null;
}

function normalizeYear(raw: string): string {
  const l = raw.toLowerCase();
  if (l.includes("2") || l.includes("second")) return "Second Year";
  if (l.includes("3") || l.includes("third")) return "Third Year";
  return raw.trim() || "General";
}

function getBuiltinBank(): BankQuestion[] {
  const list: BankQuestion[] = [];
  for (const test of MOCK_TESTS) {
    for (const q of test.questions) {
      list.push({
        ...q,
        year: test.year,
        subject: test.subject,
        difficulty: test.difficulty,
        source: "builtin",
      });
    }
  }
  return list;
}

function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean))).sort((a, b) =>
    a.localeCompare(b)
  );
}

/**
 * Loads the full MCQ question bank from a shared Google Spreadsheet CSV URL
 * with ZERO API keys and zero cost. Cached via Next.js 16 `use cache` (`minutes`)
 * so adding new rows to the spreadsheet updates the site automatically.
 */
export async function getQuestionBank(): Promise<QuestionBankResult> {
  "use cache";
  cacheLife("hours");
  cacheTag("sheet-questions", "sheet-data", "drive-content");

  const rawSource = getQuizSheetSource();
  const spreadsheetId = extractSpreadsheetId(rawSource);
  const apiKey = getSheetsApiKey();
  const tabName = process.env.GOOGLE_SHEET_QUIZ_TAB?.trim() || "Questions";
  const csvUrl = resolveCsvUrl(rawSource);

  if (!rawSource) {
    const builtin = getBuiltinBank();
    return {
      configured: false,
      sourceLabel: `${builtin.length} practice questions`,
      totalQuestions: builtin.length,
      years: uniqueSorted(builtin.map((q) => q.year)),
      subjects: uniqueSorted(builtin.map((q) => q.subject)),
      questions: builtin,
      error: null,
    };
  }

  try {
    let rows: string[][] = [];

    if (apiKey && spreadsheetId) {
      try {
        rows = await fetchSheetValuesApi(
          spreadsheetId,
          `${tabName}!A1:Z2000`,
          apiKey
        );
      } catch {
        // Fallback to first sheet range if user hasn't renamed the tab to "Questions"
        rows = await fetchSheetValuesApi(spreadsheetId, "A1:Z2000", apiKey);
      }
    } else if (csvUrl && isAllowedHttpsUrl(csvUrl, ["docs.google.com"])) {
      const res = await fetch(csvUrl, { signal: AbortSignal.timeout(8_000) });
      if (!res.ok) {
        throw new Error(
          `Google Sheet returned HTTP ${res.status}. Ensure sharing is set to "Anyone with the link can view" or published to web as CSV.`
        );
      }
      const csv = await res.text();
      rows = parseCsv(csv);
    } else {
      throw new Error("Invalid GOOGLE_SHEET_QUIZ_URL / GOOGLE_SHEET_ID value.");
    }

    if (rows.length < 2) {
      throw new Error("Spreadsheet appears empty (expected a header row and question rows).");
    }

    const headers = rows[0].map((h) => h.toLowerCase().trim());

    const qCol = findColumn(headers, ["question", "questions", "prompt", "mcq"]);
    const aCol = findColumn(headers, ["option a", "option_a", "optiona", "option 1", "choice a", "a"]);
    const bCol = findColumn(headers, ["option b", "option_b", "optionb", "option 2", "choice b", "b"]);
    const cCol = findColumn(headers, ["option c", "option_c", "optionc", "option 3", "choice c", "c"]);
    const dCol = findColumn(headers, ["option d", "option_d", "optiond", "option 4", "choice d", "d"]);
    const ansCol = findColumn(headers, ["correct answer", "correct_answer", "answer", "correct", "ans", "key"]);
    const expCol = findColumn(headers, ["explanation", "rationale", "reason", "solution", "note"]);
    const topicCol = findColumn(headers, ["topic", "unit", "chapter"]);
    const subjCol = findColumn(headers, ["subject", "paper", "category"]);
    const yearCol = findColumn(headers, ["year", "level"]);
    const diffCol = findColumn(headers, ["difficulty"]);

    if (qCol === -1 || aCol === -1 || bCol === -1 || cCol === -1 || dCol === -1 || ansCol === -1) {
      throw new Error(
        "Could not detect required columns. Expected headers such as: Question, Option A, Option B, Option C, Option D, Answer (optional: Subject, Topic, Year, Difficulty, Explanation)."
      );
    }

    const parsed: BankQuestion[] = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      const question = r[qCol] ?? "";
      const optA = r[aCol] ?? "";
      const optB = r[bCol] ?? "";
      const optC = r[cCol] ?? "";
      const optD = r[dCol] ?? "";
      if (!question || !optA || !optB || !optC || !optD) continue;

      const options: [string, string, string, string] = [optA, optB, optC, optD];
      const correctIndex = resolveCorrectIndex(r[ansCol] ?? "", options);
      if (correctIndex === null) continue;

      const subject = (subjCol !== -1 ? r[subjCol] : "") || "Cardiology";
      const topic = (topicCol !== -1 ? r[topicCol] : "") || subject;
      const year = normalizeYear(yearCol !== -1 ? r[yearCol] ?? "" : "");
      const difficulty = (diffCol !== -1 ? r[diffCol] : "") || "Exam level";
      const explanation =
        (expCol !== -1 ? r[expCol] : "") ||
        `Correct option: ${options[correctIndex]}.`;

      parsed.push({
        id: `sheet-q-${i}`,
        question,
        options,
        correctIndex,
        explanation,
        topic,
        subject,
        year,
        difficulty,
        source: "sheet",
      });
    }

    if (parsed.length === 0) {
      throw new Error(
        "No valid 4-option MCQ rows were parsed from the spreadsheet. Check that Answer contains A/B/C/D, 1–4, or the exact matching option text."
      );
    }

    return {
      configured: true,
      sourceLabel: `${parsed.length} questions available`,
      totalQuestions: parsed.length,
      years: uniqueSorted(parsed.map((q) => q.year)),
      subjects: uniqueSorted(parsed.map((q) => q.subject)),
      questions: parsed,
      error: null,
    };
  } catch (err) {
    const builtin = getBuiltinBank();
    return {
      configured: true,
      sourceLabel: `${builtin.length} practice questions`,
      totalQuestions: builtin.length,
      years: uniqueSorted(builtin.map((q) => q.year)),
      subjects: uniqueSorted(builtin.map((q) => q.subject)),
      questions: builtin,
      error:
        err instanceof Error
          ? err.message
          : "Unable to load Google Sheet question bank.",
    };
  }
}
