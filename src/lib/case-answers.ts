import { cacheLife, cacheTag } from "next/cache";
import { getDriveApiKey } from "./drive";
import { CASE_SPREADSHEET_IDS, DRIVE_ROOTS } from "./drive-config";
import {
  extractSpreadsheetId,
  fetchSheetValuesApi,
  getSheetsApiKey,
} from "./sheets";
import {
  normalizeMatchKey,
  type CaseAnswerDatabase,
  type CaseAnswerOption,
  type CaseAnswerRecord,
} from "./case-answer-types";

const DRIVE_API_BASE = "https://www.googleapis.com/drive/v3/files";
const SHEET_MIME = "application/vnd.google-apps.spreadsheet";
const FOLDER_MIME = "application/vnd.google-apps.folder";

const ECG_SHEET_PATTERNS = [
  "the cardiac journal - ecg answer manager",
  "the cardiac journal ecg answer manager",
  "ecg answer manager",
  "the cardiac journal ecg manager",
  "cardiac journal ecg manager",
  "ecg manager",
];

const ECHO_SHEET_PATTERNS = [
  "the cardiac journal - echo case database",
  "the cardiac journal echo case database",
  "echo case database",
  "echo database",
];

interface RawDriveEntry {
  id: string;
  name: string;
  mimeType: string;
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
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(field.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      field = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(field.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((c) => c.length > 0)) rows.push(row);
  }

  return rows;
}

function findColumn(headers: string[], candidates: string[]): number {
  for (const cand of candidates) {
    const exact = headers.findIndex((h) => h === cand);
    if (exact !== -1) return exact;
  }
  for (const cand of candidates) {
    // Never substring-match short keys like "e", "a", "id", "pr", "qt", "hr"
    // (otherwise "case number" wrongly matches Option E!).
    if (cand.length < 3) continue;
    const partial = headers.findIndex((h) => h.includes(cand));
    if (partial !== -1) return partial;
  }
  return -1;
}

function extractDriveFileIdFromCell(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;

  const fileMatch = value.match(/\/file\/d\/([a-zA-Z0-9_-]{15,})/);
  if (fileMatch?.[1]) return fileMatch[1];

  const idParamMatch = value.match(/[?&]id=([a-zA-Z0-9_-]{15,})/);
  if (idParamMatch?.[1]) return idParamMatch[1];

  if (/^[a-zA-Z0-9_-]{24,45}$/.test(value) && !value.includes(" ")) {
    return value;
  }

  return null;
}

function normalizeSheetTitle(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

function matchesSheetName(name: string, patterns: string[]): boolean {
  const norm = normalizeSheetTitle(name);
  return patterns.some((p) => norm === p || norm.includes(p));
}

async function listFolderEntries(
  folderId: string,
  apiKey: string
): Promise<RawDriveEntry[]> {
  const q = `'${folderId.replace(/'/g, "\\'")}' in parents and trashed = false`;
  const params = new URLSearchParams({
    q,
    pageSize: "100",
    fields: "files(id,name,mimeType)",
    key: apiKey,
    supportsAllDrives: "true",
    includeItemsFromAllDrives: "true",
  });

  const res = await fetch(`${DRIVE_API_BASE}?${params.toString()}`, {
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { files?: RawDriveEntry[] };
  return data.files ?? [];
}

async function searchFolderForSheet(
  folderId: string,
  apiKey: string,
  patterns: string[],
  depth = 0,
  maxDepth = 2
): Promise<RawDriveEntry | null> {
  const entries = await listFolderEntries(folderId, apiKey);

  // Check exact match first, then substring match
  for (const entry of entries) {
    if (entry.mimeType === SHEET_MIME && matchesSheetName(entry.name, patterns)) {
      return entry;
    }
  }

  if (depth >= maxDepth) return null;
  const subfolders = entries.filter((e) => e.mimeType === FOLDER_MIME);
  for (const sub of subfolders) {
    const found = await searchFolderForSheet(
      sub.id,
      apiKey,
      patterns,
      depth + 1,
      maxDepth
    );
    if (found) return found;
  }

  return null;
}

async function searchDriveGloballyForSheet(
  apiKey: string,
  queryTerm: string,
  patterns: string[]
): Promise<RawDriveEntry | null> {
  const q = `mimeType = '${SHEET_MIME}' and name contains '${queryTerm.replace(/'/g, "\\'")}' and trashed = false`;
  const params = new URLSearchParams({
    q,
    pageSize: "20",
    fields: "files(id,name,mimeType)",
    key: apiKey,
    supportsAllDrives: "true",
    includeItemsFromAllDrives: "true",
  });

  const res = await fetch(`${DRIVE_API_BASE}?${params.toString()}`, {
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { files?: RawDriveEntry[] };
  const match = (data.files ?? []).find((f) => matchesSheetName(f.name, patterns));
  return match ?? null;
}

async function discoverSpreadsheetId(options: {
  explicitSource: string;
  searchFolders: string[];
  patterns: string[];
  globalQueryTerm: string;
}): Promise<{ id: string | null; label: string }> {
  if (options.explicitSource) {
    const id = extractSpreadsheetId(options.explicitSource);
    if (id) return { id, label: "Connected spreadsheet" };
  }

  const driveKey = getDriveApiKey();
  if (!driveKey) {
    return { id: null, label: "Not configured" };
  }

  // Search inside known project Drive folders first (fast + reliable with API key)
  for (const folderId of options.searchFolders) {
    const found = await searchFolderForSheet(
      folderId,
      driveKey,
      options.patterns,
      0,
      2
    );
    if (found) return { id: found.id, label: found.name };
  }

  // Fallback global search for publicly shared spreadsheets matching name
  const globalMatch = await searchDriveGloballyForSheet(
    driveKey,
    options.globalQueryTerm,
    options.patterns
  );
  if (globalMatch) return { id: globalMatch.id, label: globalMatch.name };

  return { id: null, label: "Spreadsheet not found" };
}

async function loadSpreadsheetRows(
  spreadsheetId: string,
  tabName?: string
): Promise<string[][]> {
  const apiKey = getSheetsApiKey();
  if (apiKey) {
    if (tabName) {
      try {
        return await fetchSheetValuesApi(
          spreadsheetId,
          `${tabName}!A1:Z2000`,
          apiKey
        );
      } catch {
        // Fallback to first sheet
      }
    }
    return await fetchSheetValuesApi(spreadsheetId, "A1:Z2000", apiKey);
  }

  // CSV fallback when no Sheets API key is provided
  const url = tabName
    ? `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tabName)}`
    : `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/export?format=csv`;
  const res = await fetch(url, { signal: AbortSignal.timeout(8_000) });
  if (!res.ok) {
    throw new Error(`Spreadsheet returned HTTP ${res.status}.`);
  }
  return parseCsvRows(await res.text());
}

function resolveCorrectOptionIndex(
  rawAnswer: string,
  options: CaseAnswerOption[]
): number | null {
  if (!options.length || !rawAnswer.trim()) return null;
  const cleaned = rawAnswer.trim();
  const letter = cleaned
    .toUpperCase()
    .replace(/^OPTION\s*/i, "")
    .replace(/^[(\[]/, "")
    .replace(/[)\].:,\s].*$/, "")
    .trim();

  const letterIdx = options.findIndex((o) => o.label === letter);
  if (
    letterIdx !== -1 &&
    (cleaned.length === 1 || /^option\s*[a-e]$/i.test(cleaned) || /^[a-e][).:\s]/i.test(cleaned))
  ) {
    return letterIdx;
  }

  const numMatch = cleaned.match(/^([1-5])$/);
  if (numMatch) {
    const idx = Number(numMatch[1]) - 1;
    if (idx >= 0 && idx < options.length) return idx;
  }

  const lower = cleaned.toLowerCase();
  const exactIdx = options.findIndex(
    (opt) => opt.text.trim().toLowerCase() === lower
  );
  if (exactIdx !== -1) return exactIdx;

  return null;
}

function parseOptions(
  headers: string[],
  row: string[]
): CaseAnswerOption[] {
  const letters: ("A" | "B" | "C" | "D" | "E")[] = ["A", "B", "C", "D", "E"];
  const candidatesByLetter: Record<string, string[]> = {
    A: ["option a", "option_a", "optiona", "option 1", "choice a", "a"],
    B: ["option b", "option_b", "optionb", "option 2", "choice b", "b"],
    C: ["option c", "option_c", "optionc", "option 3", "choice c", "c"],
    D: ["option d", "option_d", "optiond", "option 4", "choice d", "d"],
    E: ["option e", "option_e", "optione", "option 5", "choice e", "e"],
  };

  const options: CaseAnswerOption[] = [];
  for (const label of letters) {
    const col = findColumn(headers, candidatesByLetter[label]);
    if (col !== -1 && row[col]?.trim()) {
      options.push({ label, text: row[col].trim() });
    }
  }

  if (options.length > 0) return options;

  // Fallback: single "Options" column split by newline, semicolon, or pipe
  const combinedCol = findColumn(headers, ["options", "choices"]);
  if (combinedCol !== -1 && row[combinedCol]?.trim()) {
    const parts = row[combinedCol]
      .split(/\r?\n|\s*[;|]\s*/)
      .map((p) => p.replace(/^[A-Ea-e][).:\-]\s*/, "").trim())
      .filter(Boolean)
      .slice(0, 5);
    return parts.map((text, idx) => ({
      label: letters[idx],
      text,
    }));
  }

  return [];
}

function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values.map((v) => v.trim()).filter(Boolean))).sort(
    (a, b) => a.localeCompare(b)
  );
}

function parseCaseRows(
  rows: string[][],
  kind: "ecg" | "echo"
): CaseAnswerDatabase["records"] {
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.toLowerCase().trim());

  const fileNameCol = findColumn(headers, [
    "file name",
    "filename",
    "image name",
    "video name",
    "media name",
    "ecg file",
    "echo file",
    "image",
    "video",
    "file",
    "media",
  ]);
  const titleCol = findColumn(headers, [
    "title",
    "case title",
    "case name",
    "name",
    "topic",
  ]);
  const caseIdCol = findColumn(headers, [
    "ecg number",
    "ecg no",
    "ecg id",
    "echo number",
    "echo no",
    "echo id",
    "case number",
    "case no",
    "case id",
    "case_id",
    "case",
    "id",
    "sr no",
    "sl no",
  ]);
  const linkCol = findColumn(headers, [
    "drive link",
    "drive url",
    "file id",
    "file url",
    "image url",
    "image link",
    "video url",
    "video link",
    "link",
    "url",
  ]);
  const questionCol = findColumn(headers, [
    "question",
    "prompt",
    "vignette",
    "clinical vignette",
    "stem",
    "clinical scenario",
  ]);
  const answerCol = findColumn(headers, [
    "correct answer",
    "correct_answer",
    "answer",
    "diagnosis",
    "interpretation",
    "ans",
    "key",
    "correct",
    "result",
    "label",
  ]);
  const explanationCol = findColumn(headers, [
    "explanation",
    "rationale",
    "findings",
    "key findings",
    "key features",
    "features",
    "description",
    "notes",
    "solution",
    "details",
    "discussion",
  ]);
  const categoryCol = findColumn(headers, [
    "category",
    "type",
    "group",
    "pathology",
    "system",
  ]);
  const difficultyCol = findColumn(headers, ["difficulty", "level"]);

  const detailCols: { label: string; col: number }[] =
    kind === "ecg"
      ? [
          { label: "Rate", col: findColumn(headers, ["heart rate", "rate", "hr"]) },
          { label: "Rhythm", col: findColumn(headers, ["rhythm"]) },
          { label: "PR interval", col: findColumn(headers, ["pr interval", "pr"]) },
          { label: "QRS", col: findColumn(headers, ["qrs duration", "qrs"]) },
          { label: "QT / QTc", col: findColumn(headers, ["qtc", "qt interval", "qt"]) },
          { label: "Axis", col: findColumn(headers, ["axis"]) },
        ]
      : [
          { label: "View", col: findColumn(headers, ["echo view", "view", "window", "acoustic window"]) },
          { label: "Mode", col: findColumn(headers, ["mode", "modality", "doppler"]) },
          { label: "Measurement", col: findColumn(headers, ["measurement", "measurements"]) },
          { label: "Severity", col: findColumn(headers, ["severity", "grade"]) },
        ];

  const records: CaseAnswerRecord[] = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r.every((c) => !c?.trim())) continue;

    // Try extracting a Google Drive file ID from link column or any cell
    let driveFileId: string | null = null;
    if (linkCol !== -1 && r[linkCol]) {
      driveFileId = extractDriveFileIdFromCell(r[linkCol]);
    }
    if (!driveFileId) {
      for (const cell of r) {
        if (cell && cell.includes("drive.google.com")) {
          driveFileId = extractDriveFileIdFromCell(cell);
          if (driveFileId) break;
        }
      }
    }

    const rawKeys = [
      fileNameCol !== -1 ? r[fileNameCol] ?? "" : "",
      titleCol !== -1 ? r[titleCol] ?? "" : "",
      caseIdCol !== -1 ? r[caseIdCol] ?? "" : "",
    ]
      .map((k) => k.trim())
      .filter(Boolean);

    // Fallback when a sheet omits the Case Number / File Name column:
    // row 1 maps cleanly to Echo1 / ECG 1, row 2 to Echo2 / ECG 2, etc.
    const fallbackLabel = kind === "echo" ? `Echo${i}` : `ECG ${i}`;
    if (rawKeys.length === 0) {
      rawKeys.push(fallbackLabel);
    }

    const matchKeys = Array.from(
      new Set(rawKeys.map(normalizeMatchKey).filter(Boolean))
    );

    const options = kind === "echo" ? parseOptions(headers, r) : [];
    const rawAnswer = answerCol !== -1 ? (r[answerCol] ?? "").trim() : "";
    const correctOptionIndex = resolveCorrectOptionIndex(rawAnswer, options);

    // Format answer nicely when sheet stores just "B" and Option B has full text
    let formattedAnswer = rawAnswer;
    if (
      correctOptionIndex !== null &&
      options[correctOptionIndex] &&
      rawAnswer.length <= 2
    ) {
      formattedAnswer = `${options[correctOptionIndex].label}. ${options[correctOptionIndex].text}`;
    }

    const details = detailCols
      .filter((d) => d.col !== -1 && r[d.col]?.trim())
      .map((d) => ({ label: d.label, value: r[d.col].trim() }));

    // Skip completely empty rows
    const explanation = explanationCol !== -1 ? (r[explanationCol] ?? "").trim() : "";
    const question = questionCol !== -1 ? (r[questionCol] ?? "").trim() : "";
    if (!formattedAnswer && !explanation && !question && options.length === 0) continue;

    records.push({
      id: `${kind}-ans-${i}`,
      driveFileId,
      matchKeys,
      caseLabel:
        (caseIdCol !== -1 ? (r[caseIdCol] ?? "").trim() : "") ||
        (titleCol !== -1 ? (r[titleCol] ?? "").trim() : "") ||
        fallbackLabel,
      question,
      options,
      correctOptionIndex,
      answer: formattedAnswer,
      explanation,
      details,
      category: categoryCol !== -1 ? (r[categoryCol] ?? "").trim() : "",
      difficulty: difficultyCol !== -1 ? (r[difficultyCol] ?? "").trim() : "",
    });
  }

  return records;
}

export async function getEcgAnswers(): Promise<CaseAnswerDatabase> {
  "use cache";
  cacheLife("hours");
  cacheTag("ecg-answers", "sheet-data", "drive-content");

  try {
    const explicitSource =
      process.env.GOOGLE_SHEET_ECG_URL?.trim() ||
      process.env.GOOGLE_SHEET_ECG_ID?.trim() ||
      CASE_SPREADSHEET_IDS.ecgManager;
    const { id, label } = await discoverSpreadsheetId({
      explicitSource,
      searchFolders: [DRIVE_ROOTS.ecgLibrary, DRIVE_ROOTS.studentLibrary],
      patterns: ECG_SHEET_PATTERNS,
      globalQueryTerm: "ecg answer manager",
    });

    if (!id) {
      return {
        found: false,
        sourceLabel: label,
        records: [],
        categories: [],
        difficulties: [],
        error: null,
      };
    }

    const rows = await loadSpreadsheetRows(
      id,
      process.env.GOOGLE_SHEET_ECG_TAB?.trim() || "Sheet1"
    );
    const records = parseCaseRows(rows, "ecg");
    return {
      found: true,
      sourceLabel: "The Cardiac Journal - ECG Answer Manager",
      records,
      categories: uniqueSorted(records.map((r) => r.category)),
      difficulties: uniqueSorted(records.map((r) => r.difficulty)),
      error: null,
    };
  } catch (err) {
    return {
      found: false,
      sourceLabel: "Unavailable",
      records: [],
      categories: [],
      difficulties: [],
      error: err instanceof Error ? err.message : "Unable to load ECG answers.",
    };
  }
}

export async function getEchoAnswers(): Promise<CaseAnswerDatabase> {
  "use cache";
  cacheLife("hours");
  cacheTag("echo-answers", "sheet-data", "drive-content");

  try {
    const explicitSource =
      process.env.GOOGLE_SHEET_ECHO_URL?.trim() ||
      process.env.GOOGLE_SHEET_ECHO_ID?.trim() ||
      CASE_SPREADSHEET_IDS.echoCaseDatabase;
    const { id, label } = await discoverSpreadsheetId({
      explicitSource,
      searchFolders: [DRIVE_ROOTS.echoLibrary, DRIVE_ROOTS.studentLibrary],
      patterns: ECHO_SHEET_PATTERNS,
      globalQueryTerm: "echo case database",
    });

    if (!id) {
      return {
        found: false,
        sourceLabel: label,
        records: [],
        categories: [],
        difficulties: [],
        error: null,
      };
    }

    const rows = await loadSpreadsheetRows(
      id,
      process.env.GOOGLE_SHEET_ECHO_TAB?.trim() || "Sheet1"
    );
    const records = parseCaseRows(rows, "echo");
    return {
      found: true,
      sourceLabel: "The Cardiac Journal - Echo Case Database",
      records,
      categories: uniqueSorted(records.map((r) => r.category)),
      difficulties: uniqueSorted(records.map((r) => r.difficulty)),
      error: null,
    };
  } catch (err) {
    return {
      found: false,
      sourceLabel: "Unavailable",
      records: [],
      categories: [],
      difficulties: [],
      error: err instanceof Error ? err.message : "Unable to load Echo answers.",
    };
  }
}
