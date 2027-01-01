"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/Badge";
import { DailyChallengeCard } from "@/components/DailyChallengeCard";
import { LmsTracksSection } from "@/components/LmsTracksSection";
import { ArrowRightIcon, RotateCcwIcon } from "@/components/Icons";
import {
  clearStudySession,
  readStudySession,
  subscribeStudySession,
  updateStudySession,
  type StudySession,
} from "@/lib/study-session";

interface DashboardState {
  examDate: string;
  checked: Record<string, boolean>;
  bookmarks: string[];
}

const DASHBOARD_KEY = "tcj-study-dashboard-v1";

const SYLLABUS_ITEMS = [
  { id: "y2-path", label: "2nd Yr · Applied Pathology & Microbiology" },
  { id: "y2-intro", label: "2nd Yr · Intro to Cardiac Care Technology" },
  { id: "y2-med", label: "2nd Yr · Medicine Relevant to CCT" },
  { id: "y2-pharm", label: "2nd Yr · Cardiovascular Pharmacology" },
  { id: "y3-adv", label: "3rd Yr · Advance Cardiology" },
  { id: "y3-app", label: "3rd Yr · Applied Cardiology & Echo" },
  { id: "y3-clin", label: "3rd Yr · Clinical Cardiology & Cath Lab" },
] as const;

const ALL_LABS = [
  { title: "Emergency & ICU Guide", href: "/emergency-icu", cat: "Acute Care" },
  { title: "Clinical Risk Scores", href: "/risk-scores", cat: "Stratification" },
  { title: "ABG & Acid–Base Lab", href: "/abg-lab", cat: "ICU" },
  { title: "OSCE Case Trainer", href: "/osce", cat: "Cases" },
  { title: "ECG Lab (39 Rhythms)", href: "/ecg-lab", cat: "ECG" },
  { title: "ECG Axis & Territory", href: "/ecg-axis", cat: "ECG" },
  { title: "ECG Lead Placement", href: "/lead-placement", cat: "ECG" },
  { title: "Pacemaker & ICD Lab", href: "/pacemaker-lab", cat: "EP" },
  { title: "Heart Sounds & Murmurs", href: "/heart-sounds", cat: "Audio" },
  { title: "Echo Windows Trainer", href: "/echo-windows", cat: "Echo" },
  { title: "Valve & Diastolic Grading", href: "/echo-grading", cat: "Echo" },
  { title: "Cath Lab Hemodynamics", href: "/cath-lab", cat: "Cath" },
  { title: "Coronary Angio Views", href: "/angiography", cat: "Cath" },
  { title: "Congenital Shunts Lab", href: "/shunts-lab", cat: "Congenital" },
  { title: "IABP Timing Lab", href: "/iabp-lab", cat: "MCS / ICU" },
  { title: "Calculators Suite", href: "/calculators", cat: "Formulas" },
  { title: "Cardiology Drugs", href: "/drugs", cat: "Pharmacology" },
  { title: "Flashcards (SM-2)", href: "/flashcards", cat: "Recall" },
  { title: "Animation Lab (3D)", href: "/animation-lab", cat: "3D Visual" },
] as const;

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function DashboardClient() {
  const [dash, setDash] = useState<DashboardState>({
    examDate: "",
    checked: {},
    bookmarks: ["/emergency-icu", "/ecg-lab", "/calculators"],
  });
  const [session, setSession] = useState<StudySession | null>(null);

  useEffect(() => {
    const sync = () => {
      setSession(readStudySession());
      try {
        const raw = window.localStorage.getItem(DASHBOARD_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<DashboardState>;
          setDash({
            examDate: parsed.examDate || "",
            checked: parsed.checked || {},
            bookmarks: Array.isArray(parsed.bookmarks)
              ? parsed.bookmarks
              : ["/emergency-icu", "/ecg-lab", "/calculators"],
          });
        }
      } catch {
        // Ignore storage errors
      }
    };
    const id = window.requestAnimationFrame(sync);
    const unsub = subscribeStudySession(sync);
    return () => {
      window.cancelAnimationFrame(id);
      unsub();
    };
  }, []);

  const updateDash = (next: DashboardState) => {
    setDash(next);
    try {
      window.localStorage.setItem(DASHBOARD_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const resetAllLocalData = () => {
    clearStudySession();
    try {
      window.localStorage.removeItem(DASHBOARD_KEY);
    } catch {
      // Ignore
    }
    setDash({
      examDate: "",
      checked: {},
      bookmarks: ["/emergency-icu", "/ecg-lab", "/calculators"],
    });
    setSession(readStudySession());
  };

  const daysLeft = dash.examDate
    ? Math.max(
        0,
        Math.ceil(
          (Date.parse(dash.examDate) - Date.parse(todayKey())) / 86_400_000
        )
      )
    : null;

  const doneCount = SYLLABUS_ITEMS.filter((s) => dash.checked[s.id]).length;
  const pct = Math.round((doneCount / SYLLABUS_ITEMS.length) * 100);

  const toggleBookmark = (href: string) => {
    const exists = dash.bookmarks.includes(href);
    const bookmarks = exists
      ? dash.bookmarks.filter((b) => b !== href)
      : [...dash.bookmarks, href];
    updateDash({ ...dash, bookmarks });
  };

  return (
    <div className="space-y-8">
      {/* Anonymous Zero-Login Session Profile */}
      <section className="border border-border border-l-4 border-l-primary bg-surface p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="overline-label text-primary">
                Anonymous Local Session
              </p>
              <Badge variant="success" uppercase>
                No login needed
              </Badge>
            </div>
            <h2 className="mt-1.5 font-serif text-xl md:text-2xl">
              {session?.displayName
                ? `Welcome back, ${session.displayName}`
                : "Personalize this browser session (optional)"}
            </h2>
            <p className="mt-1 text-xs text-text-secondary">
              Remembered strictly on this device via browser storage (ID:{" "}
              <code className="font-mono">
                {session?.deviceId ?? "initializing…"}
              </code>
              ). Nothing is uploaded to any server or database.
            </p>
          </div>
          <button
            type="button"
            onClick={resetAllLocalData}
            className="inline-flex min-h-[36px] items-center gap-1.5 border border-border bg-background px-3 text-xs font-semibold text-text-secondary hover:border-error hover:text-error"
          >
            <RotateCcwIcon width={13} height={13} />
            <span>Reset session</span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:max-w-[540px]">
          <label className="text-xs">
            <span className="font-semibold text-text-secondary">
              Nickname (optional)
            </span>
            <input
              type="text"
              maxLength={40}
              value={session?.displayName ?? ""}
              placeholder="e.g. Dr. Arjun"
              onChange={(e) =>
                updateStudySession((prev) => ({
                  ...prev,
                  displayName: e.target.value,
                }))
              }
              className="mt-1 min-h-[40px] w-full border border-border bg-background px-3 text-sm focus:border-primary"
            />
          </label>
          <label className="text-xs">
            <span className="font-semibold text-text-secondary">
              Study year / role
            </span>
            <select
              value={session?.studyYear ?? ""}
              onChange={(e) =>
                updateStudySession((prev) => ({
                  ...prev,
                  studyYear: e.target.value as StudySession["studyYear"],
                }))
              }
              className="mt-1 min-h-[40px] w-full border border-border bg-background px-3 text-sm focus:border-primary"
            >
              <option value="">Select (optional)</option>
              <option value="Second Year">Second Year</option>
              <option value="Third Year">Third Year</option>
              <option value="Intern / Doctor">Intern / Doctor</option>
            </select>
          </label>
        </div>
      </section>

      {/* Top KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-border border-t-4 border-t-primary bg-surface p-5">
          <p className="overline-label text-text-secondary">Study Streak</p>
          <p className="mt-1 font-serif text-3xl font-bold text-primary">
            {session?.streak ?? 1}{" "}
            {(session?.streak ?? 1) === 1 ? "day" : "days"}
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            Visits tracked locally: {session?.visitCount ?? 1}
          </p>
        </div>

        <div className="border border-border border-t-4 border-t-primary bg-surface p-5">
          <p className="overline-label text-text-secondary">Exam Countdown</p>
          <p className="mt-1 font-serif text-3xl font-bold text-text-primary">
            {daysLeft !== null ? `${daysLeft} days` : "Set date"}
          </p>
          <input
            type="date"
            aria-label="Target exam date"
            value={dash.examDate}
            onChange={(e) =>
              updateDash({ ...dash, examDate: e.target.value })
            }
            className="mt-2 min-h-[34px] w-full border border-border bg-background px-2 text-xs"
          />
        </div>

        <div className="border border-border border-t-4 border-t-primary bg-surface p-5">
          <p className="overline-label text-text-secondary">
            Syllabus Progress
          </p>
          <p className="mt-1 font-serif text-3xl font-bold text-text-primary">
            {doneCount} / {SYLLABUS_ITEMS.length}
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden border border-border bg-background">
            <div
              className="h-full bg-primary transition-[width] duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Daily Clinical Challenge */}
      <DailyChallengeCard />

      {/* Guided LMS Learning Tracks, Certificates & JSON Backup */}
      <LmsTracksSection />

      {/* Recently Visited + Syllabus + Bookmarks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="border border-border bg-surface p-5 md:p-6 lg:col-span-6">
          <h2 className="font-serif text-xl">Syllabus Revision Checklist</h2>
          <div className="mt-4 space-y-2">
            {SYLLABUS_ITEMS.map((item) => (
              <label
                key={item.id}
                className="flex cursor-pointer items-center gap-3 border border-border bg-background p-3 text-sm"
              >
                <input
                  type="checkbox"
                  checked={Boolean(dash.checked[item.id])}
                  onChange={() =>
                    updateDash({
                      ...dash,
                      checked: {
                        ...dash.checked,
                        [item.id]: !dash.checked[item.id],
                      },
                    })
                  }
                  className="h-4 w-4 accent-[var(--color-primary)]"
                />
                <span
                  className={
                    dash.checked[item.id]
                      ? "text-text-secondary line-through"
                      : "text-text-primary"
                  }
                >
                  {item.label}
                </span>
              </label>
            ))}
          </div>
        </section>

        <div className="space-y-6 lg:col-span-6">
          <section className="border border-border bg-surface p-5 md:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-xl">Starred Quick Access</h2>
              <Badge variant="brand">{dash.bookmarks.length} pinned</Badge>
            </div>
            {dash.bookmarks.length === 0 ? (
              <p className="mt-4 text-sm text-text-secondary">
                Tap ★ on any lab below to pin your favorites here.
              </p>
            ) : (
              <div className="mt-4 space-y-2">
                {ALL_LABS.filter((l) => dash.bookmarks.includes(l.href)).map(
                  (lab) => (
                    <Link
                      key={lab.href}
                      href={lab.href}
                      className="flex items-center justify-between border border-border bg-background px-4 py-3 text-sm font-semibold text-text-primary no-underline hover:border-primary hover:text-primary"
                    >
                      <span className="truncate">{lab.title}</span>
                      <ArrowRightIcon width={14} height={14} className="shrink-0" />
                    </Link>
                  )
                )}
              </div>
            )}
          </section>

          {session && session.recent.length > 0 && (
            <section className="border border-border bg-surface p-5 md:p-6">
              <h2 className="font-serif text-xl">Recently Visited</h2>
              <div className="mt-3 space-y-1.5">
                {session.recent.map((r) => (
                  <Link
                    key={r.href}
                    href={r.href}
                    className="flex items-center justify-between border border-border bg-background px-3.5 py-2.5 text-xs font-semibold text-text-primary no-underline hover:border-primary hover:text-primary"
                  >
                    <span className="truncate">{r.label}</span>
                    <ArrowRightIcon width={13} height={13} className="shrink-0" />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Complete Interactive Labs Directory */}
      <section className="border border-border bg-surface p-5 md:p-6">
        <h2 className="font-serif text-xl">
          All {ALL_LABS.length} Interactive Labs &amp; Tools
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_LABS.map((lab) => {
            const pinned = dash.bookmarks.includes(lab.href);
            return (
              <div
                key={lab.href}
                className="interactive-card flex items-center justify-between gap-2 border border-border bg-background p-3"
              >
                <Link
                  href={lab.href}
                  className="min-w-0 flex-1 no-underline hover:text-primary"
                >
                  <p className="overline-label text-[10px] text-primary">
                    {lab.cat}
                  </p>
                  <p className="truncate text-sm font-semibold text-text-primary">
                    {lab.title}
                  </p>
                </Link>
                <button
                  type="button"
                  aria-label={pinned ? `Unpin ${lab.title}` : `Pin ${lab.title}`}
                  onClick={() => toggleBookmark(lab.href)}
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center border text-sm font-bold ${
                    pinned
                      ? "border-primary bg-primary-tint text-primary"
                      : "border-border bg-surface text-text-secondary hover:border-primary hover:text-primary"
                  }`}
                >
                  {pinned ? "★" : "☆"}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
