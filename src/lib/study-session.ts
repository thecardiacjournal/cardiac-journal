export interface RecentVisit {
  href: string;
  label: string;
  visitedAt: number;
}

export interface StudySession {
  /** Anonymous local device ID — stays strictly in this browser, never sent to a DB. */
  deviceId: string;
  /** Optional friendly nickname set on /dashboard (no login/email needed). */
  displayName: string;
  /** Optional study level for personalized greeting. */
  studyYear: "" | "Second Year" | "Third Year" | "Intern / Doctor";
  lastPath: string;
  lastTitle: string;
  lastVisitedAt: number;
  recent: RecentVisit[];
  streak: number;
  lastActiveDate: string;
  visitCount: number;
  dailyChallengeDoneDate: string;
  bedsideMode: boolean;
}

export const SESSION_STORAGE_KEY = "tcj-session-v1";
const SESSION_EVENT = "tcj-session-updated";

export function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function generateLocalId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `tcj_${Date.now().toString(36)}_${rand}`;
}

export function createDefaultSession(): StudySession {
  return {
    deviceId: generateLocalId(),
    displayName: "",
    studyYear: "",
    lastPath: "",
    lastTitle: "",
    lastVisitedAt: 0,
    recent: [],
    streak: 1,
    lastActiveDate: getTodayKey(),
    visitCount: 1,
    dailyChallengeDoneDate: "",
    bedsideMode: false,
  };
}

export function readStudySession(): StudySession {
  if (typeof window === "undefined") return createDefaultSession();
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return createDefaultSession();
    const parsed = JSON.parse(raw) as Partial<StudySession>;
    return {
      deviceId:
        typeof parsed.deviceId === "string" && parsed.deviceId
          ? parsed.deviceId
          : generateLocalId(),
      displayName:
        typeof parsed.displayName === "string"
          ? parsed.displayName.slice(0, 40)
          : "",
      studyYear:
        parsed.studyYear === "Second Year" ||
        parsed.studyYear === "Third Year" ||
        parsed.studyYear === "Intern / Doctor"
          ? parsed.studyYear
          : "",
      lastPath: typeof parsed.lastPath === "string" ? parsed.lastPath : "",
      lastTitle: typeof parsed.lastTitle === "string" ? parsed.lastTitle : "",
      lastVisitedAt:
        typeof parsed.lastVisitedAt === "number" ? parsed.lastVisitedAt : 0,
      recent: Array.isArray(parsed.recent) ? parsed.recent.slice(0, 6) : [],
      streak:
        typeof parsed.streak === "number" && parsed.streak >= 1
          ? parsed.streak
          : 1,
      lastActiveDate:
        typeof parsed.lastActiveDate === "string" && parsed.lastActiveDate
          ? parsed.lastActiveDate
          : getTodayKey(),
      visitCount:
        typeof parsed.visitCount === "number" && parsed.visitCount >= 1
          ? parsed.visitCount
          : 1,
      dailyChallengeDoneDate:
        typeof parsed.dailyChallengeDoneDate === "string"
          ? parsed.dailyChallengeDoneDate
          : "",
      bedsideMode: Boolean(parsed.bedsideMode),
    };
  } catch {
    return createDefaultSession();
  }
}

export function writeStudySession(next: StudySession): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(SESSION_EVENT));
  } catch {
    // Ignore storage quota/private mode errors
  }
}

export function updateStudySession(
  updater: (prev: StudySession) => StudySession
): StudySession {
  const next = updater(readStudySession());
  writeStudySession(next);
  return next;
}

export function clearStudySession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(SESSION_EVENT));
  } catch {
    // Ignore
  }
}

export function subscribeStudySession(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => cb();
  window.addEventListener(SESSION_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(SESSION_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

/** Friendly label from pathname for "Continue Studying". */
export function labelForPath(pathname: string): string {
  const known: Record<string, string> = {
    "/emergency-icu": "Emergency & ICU Guide",
    "/risk-scores": "Clinical Risk Scores",
    "/abg-lab": "ABG & Acid–Base Lab",
    "/pacemaker-lab": "Pacemaker & ICD Lab",
    "/angiography": "Coronary Angio Views",
    "/echo-grading": "Valve & Diastolic Grading",
    "/drugs": "Cardiology Drugs",
    "/lead-placement": "ECG Lead Placement",
    "/iabp-lab": "IABP Timing Lab",
    "/osce": "OSCE Case Trainer",
    "/shunts-lab": "Congenital Shunts Lab",
    "/heart-sounds": "Heart Sounds & Murmurs",
    "/cath-lab": "Cath Lab Hemodynamics",
    "/calculators": "Calculators Suite",
    "/ecg-axis": "ECG Axis & Territory",
    "/echo-windows": "Echo Windows Trainer",
    "/flashcards": "Flashcards (SM-2)",
    "/ecg-lab": "ECG Lab (39 Rhythms)",
    "/ecg-library": "ECG Library",
    "/echo-library": "Echo Library",
    "/animation-lab": "Animation Lab (3D)",
    "/ai-mock-tests": "AI Mock Tests",
    "/cardiology-notes": "Cardiology Notes",
    "/cardiology-notes/second-year": "Second Year Notes",
    "/cardiology-notes/third-year": "Third Year Notes",
    "/cardiology-notes/second-year-exam-preparation": "2nd Year Exam Prep",
    "/cardiology-notes/third-year-exam-preparation": "3rd Year Exam Prep",
    "/faqs": "FAQs",
    "/about": "About",
  };
  if (known[pathname]) return known[pathname];
  if (pathname.startsWith("/cardiology-notes/")) {
    const slug = pathname.split("/").pop() ?? "Notes";
    return slug
      .split("-")
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
      .join(" ");
  }
  return "";
}
