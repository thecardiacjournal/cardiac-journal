import { SUBJECT_NOTES } from "@/content/notes";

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
      searchText: `${note.title} ${note.shortTitle} ${note.year} ${note.summary}`.toLowerCase(),
    });
  }

  entries.push(
    {
      title: "ECG Lab",
      category: "Interactive Simulator",
      href: "/ecg-lab",
      snippet:
        "Live dual-channel ECG oscilloscope covering 39 patterns including LVH, RVH, LAE, RAE, LBBB, RBBB, LAFB, LPFB, AV blocks, arrhythmias, ischemia, electrolytes, and interactive calipers.",
      searchText:
        "ecg lab live monitor oscilloscope simulator calipers lvh rvh lae rae lbbb rbbb lafb lpfb bifascicular incomplete rbbb trifascicular junctional afib flutter pac svt wpw av block mobitz wenckebach pvc vt torsades vfib asystole stemi nstemi pericarditis wellens hyperkalemia hypokalemia long qt digoxin brugada".toLowerCase(),
    },
    {
      title: "ECG Library",
      category: "Diagnostics",
      href: "/ecg-library",
      snippet: "Anonymized electrocardiogram (ECG) cases and reference strips.",
      searchText: "ecg electrocardiogram rhythm strip library".toLowerCase(),
    },
    {
      title: "Echo Library",
      category: "Cardiac Imaging",
      href: "/echo-library",
      snippet: "Echocardiography still frames, views, and upcoming video loops.",
      searchText: "echo echocardiography video loop doppler library".toLowerCase(),
    },
    {
      title: "Animation Lab",
      category: "Visual Learning",
      href: "/animation-lab",
      snippet: "Interactive 3D cardiac cycle simulation with valves, ECG sync, and S1/S2 sounds.",
      searchText: "animation video lecture learning lab 3d cardiac cycle heart valves".toLowerCase(),
    },
    {
      title: "AI Mock Tests",
      category: "Practice",
      href: "/ai-mock-tests",
      snippet: "Randomized MCQ mock tests with instant explanations and score breakdowns.",
      searchText: "mock test mcq quiz exam practice".toLowerCase(),
    }
  );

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
