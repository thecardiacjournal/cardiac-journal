"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/Badge";
import { ArrowRightIcon } from "@/components/Icons";

interface DashboardState {
  examDate: string;
  streak: number;
  lastVisit: string;
  checked: Record<string, boolean>;
  bookmarks: string[];
}

const STORAGE_KEY = "tcj-study-dashboard-v1";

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
  const [state, setState] = useState<DashboardState>({
    examDate: "",
    streak: 1,
    lastVisit: "",
    checked: {},
    bookmarks: ["/emergency-icu", "/ecg-lab", "/calculators"],
  });

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        const today = todayKey();
        if (raw) {
          const parsed = JSON.parse(raw) as DashboardState;
          let streak = parsed.streak || 1;
          if (parsed.lastVisit && parsed.lastVisit !== today) {
            const diffDays = Math.round(
              (Date.parse(today) - Date.parse(parsed.lastVisit)) / 86_400_000
            );
            streak = diffDays === 1 ? streak + 1 : 1;
          }
          const updated: DashboardState = {
            examDate: parsed.examDate || "",
            streak,
            lastVisit: today,
            checked: parsed.checked || {},
            bookmarks: Array.isArray(parsed.bookmarks)
              ? parsed.bookmarks
              : ["/emergency-icu", "/ecg-lab", "/calculators"],
          };
          setState(updated);
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        } else {
          const initial: DashboardState = {
            examDate: "",
            streak: 1,
            lastVisit: today,
            checked: {},
            bookmarks: ["/emergency-icu", "/ecg-lab", "/calculators"],
          };
          setState(initial);
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const update = (next: DashboardState) => {
    setState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const daysLeft = state.examDate
    ? Math.max(
        0,
        Math.ceil(
          (Date.parse(state.examDate) - Date.parse(todayKey())) / 86_400_000
        )
      )
    : null;

  const doneCount = SYLLABUS_ITEMS.filter((s) => state.checked[s.id]).length;
  const pct = Math.round((doneCount / SYLLABUS_ITEMS.length) * 100);

  const toggleBookmark = (href: string) => {
    const exists = state.bookmarks.includes(href);
    const bookmarks = exists
      ? state.bookmarks.filter((b) => b !== href)
      : [...state.bookmarks, href];
    update({ ...state, bookmarks });
  };

  return (
    <div className="space-y-8">
      {/* Top KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-border border-t-4 border-t-primary bg-surface p-5">
          <p className="overline-label text-text-secondary">Study Streak</p>
          <p className="mt-1 font-serif text-3xl font-bold text-primary">
            {state.streak} {state.streak === 1 ? "day" : "days"}
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            Stored privately in this browser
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
            value={state.examDate}
            onChange={(e) => update({ ...state, examDate: e.target.value })}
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

      {/* Syllabus Checklist + Bookmarks */}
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
                  checked={Boolean(state.checked[item.id])}
                  onChange={() =>
                    update({
                      ...state,
                      checked: {
                        ...state.checked,
                        [item.id]: !state.checked[item.id],
                      },
                    })
                  }
                  className="h-4 w-4 accent-[var(--color-primary)]"
                />
                <span
                  className={
                    state.checked[item.id]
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

        <section className="border border-border bg-surface p-5 md:p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-xl">Starred Quick Access</h2>
            <Badge variant="brand">{state.bookmarks.length} pinned</Badge>
          </div>
          {state.bookmarks.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">
              Tap the star button on any lab below to pin your favorites here.
            </p>
          ) : (
            <div className="mt-4 space-y-2">
              {ALL_LABS.filter((l) => state.bookmarks.includes(l.href)).map(
                (lab) => (
                  <Link
                    key={lab.href}
                    href={lab.href}
                    className="flex items-center justify-between border border-border bg-background px-4 py-3 text-sm font-semibold text-text-primary no-underline hover:border-primary hover:text-primary"
                  >
                    <span>{lab.title}</span>
                    <ArrowRightIcon width={14} height={14} />
                  </Link>
                )
              )}
            </div>
          )}
        </section>
      </div>

      {/* Complete Interactive Labs Directory */}
      <section className="border border-border bg-surface p-5 md:p-6">
        <h2 className="font-serif text-xl">
          All {ALL_LABS.length} Interactive Labs &amp; Tools
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_LABS.map((lab) => {
            const pinned = state.bookmarks.includes(lab.href);
            return (
              <div
                key={lab.href}
                className="flex items-center justify-between gap-2 border border-border bg-background p-3"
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
