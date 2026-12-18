import { ANIMATION_MODULES } from "@/content/animations";
import { ECG_CASES } from "@/content/ecg";
import { ECHO_CASES } from "@/content/echo";
import {
  SECOND_YEAR_EXAM_PREP,
  SUBJECT_NOTES,
  THIRD_YEAR_EXAM_PREP,
} from "@/content/notes";

export interface StudySourceHit {
  title: string;
  category: string;
  href: string;
  snippet: string;
  score: number;
}

interface SearchEntry {
  title: string;
  category: string;
  href: string;
  snippet: string;
  searchText: string;
}

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "what", "how", "why", "when", "where", "who",
  "are", "is", "was", "were", "can", "you", "your", "tell", "about", "find",
  "show", "give", "me", "from", "this", "that", "have", "does", "into", "notes",
  "normal", "please", "explain", "difference", "between",
]);

function buildIndex(): SearchEntry[] {
  const entries: SearchEntry[] = [];

  for (const note of SUBJECT_NOTES) {
    entries.push({
      title: `${note.title} (${note.year})`,
      category: "Cardiology Notes",
      href: `/cardiology-notes/${note.yearSlug}/${note.slug}`,
      snippet: note.summary,
      searchText: `${note.title} ${note.year} ${note.summary} ${note.learningObjectives.join(" ")}`.toLowerCase(),
    });

    for (const section of note.sections) {
      const tableText = section.table
        ? section.table.rows.map((r) => Object.values(r).join(" ")).join(" ")
        : "";
      const body = [
        section.paragraphs.join(" "),
        section.bullets?.join(" ") ?? "",
        section.callout?.body ?? "",
      ]
        .filter(Boolean)
        .join(" ");

      entries.push({
        title: `${section.heading} — ${note.shortTitle}`,
        category: `${note.year} Notes`,
        href: `/cardiology-notes/${note.yearSlug}/${note.slug}#${section.id}`,
        snippet: body.slice(0, 260) + (body.length > 260 ? "…" : ""),
        searchText: `${note.title} ${section.heading} ${body} ${tableText}`.toLowerCase(),
      });
    }
  }

  for (const ecg of ECG_CASES) {
    const snippet = `${ecg.summary} Rate: ${ecg.rate}. PR: ${ecg.prInterval}. QRS: ${ecg.qrsDuration}.`;
    entries.push({
      title: ecg.title,
      category: "ECG Library",
      href: `/ecg-library/${ecg.slug}`,
      snippet,
      searchText: `${ecg.title} ${ecg.category} ${ecg.rhythmType} ${ecg.summary} ${ecg.keyFindings.join(" ")} ${ecg.clinicalContext} ecg`.toLowerCase(),
    });
  }

  for (const echo of ECHO_CASES) {
    const meas = echo.measurements.map((m) => `${m.parameter}: ${m.value} (ref ${m.reference})`).join("; ");
    const snippet = `${echo.summary} ${meas}`.slice(0, 280);
    entries.push({
      title: echo.title,
      category: "Echo Library",
      href: `/echo-library/${echo.slug}`,
      snippet,
      searchText: `${echo.title} ${echo.viewType} ${echo.pathology} ${echo.acousticWindow} ${echo.summary} ${meas} echo`.toLowerCase(),
    });
  }

  for (const topic of SECOND_YEAR_EXAM_PREP) {
    const text = [...topic.pyqs, ...topic.mostRepeated].join(" ");
    entries.push({
      title: `Second Year Exam Prep — ${topic.subject}`,
      category: "Exam Preparation",
      href: "/cardiology-notes/second-year-exam-preparation",
      snippet: `PYQs & repeated topics: ${topic.pyqs[0] ?? ""} ${topic.mostRepeated[0] ?? ""}`,
      searchText: `second year 2nd year exam pyq repeated ${topic.subject} ${text}`.toLowerCase(),
    });
  }

  for (const topic of THIRD_YEAR_EXAM_PREP) {
    const text = [...topic.pyqs, ...topic.mostRepeated].join(" ");
    entries.push({
      title: `Third Year Exam Prep — ${topic.subject}`,
      category: "Exam Preparation",
      href: "/cardiology-notes/third-year-exam-preparation",
      snippet: `PYQs & repeated topics: ${topic.pyqs[0] ?? ""} ${topic.mostRepeated[0] ?? ""}`,
      searchText: `third year 3rd year exam pyq repeated ${topic.subject} ${text}`.toLowerCase(),
    });
  }

  for (const anim of ANIMATION_MODULES) {
    entries.push({
      title: anim.title,
      category: "Animation Lab",
      href: "/animation-lab",
      snippet: anim.summary,
      searchText: `${anim.title} ${anim.category} ${anim.summary} ${anim.learningObjectives.join(" ")} animation`.toLowerCase(),
    });
  }

  return entries;
}

const INDEX = buildIndex();

function tokenize(query: string): string[] {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((tok) => tok.length >= 2 && !STOP_WORDS.has(tok));
}

export function searchStudyLibrary(
  query: string,
  limit = 4
): StudySourceHit[] {
  const lower = query.toLowerCase();
  const tokens = tokenize(query);
  // Keep "normal" when asking about specific normal ranges (e.g. normal pr interval)
  if (lower.includes("normal") && !tokens.includes("normal")) {
    tokens.push("normal");
  }
  if (tokens.length === 0) return [];

  const scored: StudySourceHit[] = [];
  for (const entry of INDEX) {
    let score = 0;
    const lowerTitle = entry.title.toLowerCase();
    for (const tok of tokens) {
      if (lowerTitle.includes(tok)) score += 4;
      if (entry.searchText.includes(tok)) score += 1.5;
    }
    if (lower.length >= 4 && entry.searchText.includes(lower.trim())) {
      score += 5;
    }
    if (score > 0) {
      scored.push({
        title: entry.title,
        category: entry.category,
        href: entry.href,
        snippet: entry.snippet,
        score,
      });
    }
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}
