"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/Badge";
import { ArrowRightIcon } from "@/components/Icons";
import { readStudySession } from "@/lib/study-session";

interface TrackStep {
  id: string;
  label: string;
  href: string;
}

interface LmsTrack {
  id: string;
  title: string;
  level: string;
  description: string;
  steps: TrackStep[];
}

const TRACKS_KEY = "tcj-tracks-v1";
const BACKUP_KEYS = [
  "tcj-session-v1",
  "tcj-study-dashboard-v1",
  "tcj-flashcards-sm2-v1",
  TRACKS_KEY,
] as const;

const TRACKS: readonly LmsTrack[] = [
  {
    id: "y2-mastery",
    title: "Second Year Exam Mastery",
    level: "B.Sc. CCT · 2nd Year",
    description:
      "Core fundamentals from pathology and lead placement to rhythm recognition, pharmacology, and previous year questions.",
    steps: [
      { id: "y2-1", label: "Applied Pathology & Microbiology Notes", href: "/cardiology-notes/second-year/applied-pathology-and-microbiology" },
      { id: "y2-2", label: "ECG Lead Placement & Reversal Check", href: "/lead-placement" },
      { id: "y2-3", label: "12-Lead Axis & Coronary Territory Wheel", href: "/ecg-axis" },
      { id: "y2-4", label: "ECG Lab (39 Live Rhythms)", href: "/ecg-lab" },
      { id: "y2-5", label: "Action Potential & Antiarrhythmic Targets", href: "/animation-lab#action-potential" },
      { id: "y2-6", label: "Cardiology Drugs & Antidotes Sheet", href: "/drugs" },
      { id: "y2-7", label: "Second Year Exam Prep (PYQs)", href: "/cardiology-notes/second-year-exam-preparation" },
    ],
  },
  {
    id: "y3-cath-echo",
    title: "Third Year Cath & Echo Track",
    level: "B.Sc. CCT · 3rd Year",
    description:
      "Master TTE imaging planes, valve grading, hemodynamic equations, catheter pullback curves, angiography, and congenital shunts.",
    steps: [
      { id: "y3-1", label: "Echo Probe & Acoustic Windows", href: "/echo-windows" },
      { id: "y3-2", label: "Valve Severity & Diastolic Grading", href: "/echo-grading" },
      { id: "y3-3", label: "Cardiology Calculators (AVA, Fick, Qp:Qs)", href: "/calculators" },
      { id: "y3-4", label: "LV Pressure–Volume Loop Simulator", href: "/animation-lab#pv-loop" },
      { id: "y3-5", label: "Cath Lab Pullback Waveforms", href: "/cath-lab" },
      { id: "y3-6", label: "Coronary Angiography Views (Spider View)", href: "/angiography" },
      { id: "y3-7", label: "Congenital Shunts & Blood-Flow Lab", href: "/shunts-lab" },
    ],
  },
  {
    id: "ccu-night",
    title: "CCU & Emergency Night-Shift Track",
    level: "Interns · Residents · Nurses",
    description:
      "Rapid-response bedside mastery covering ACLS, arrhythmias, ABGs, pacemakers, IABP timing errors, and emergency OSCE cases.",
    steps: [
      { id: "ccu-1", label: "Cardiac Emergency & ICU Guide", href: "/emergency-icu" },
      { id: "ccu-2", label: "Clinical Risk Scores (CHA₂DS₂-VASc, Wells, TIMI)", href: "/risk-scores" },
      { id: "ccu-3", label: "ABG & Acid–Base Interpreter", href: "/abg-lab" },
      { id: "ccu-4", label: "Pacemaker & ICD Troubleshooting Lab", href: "/pacemaker-lab" },
      { id: "ccu-5", label: "IABP Timing Error Simulator", href: "/iabp-lab" },
      { id: "ccu-6", label: "Heart Sounds & Murmur Synthesizer", href: "/heart-sounds" },
      { id: "ccu-7", label: "OSCE Clinical Case Vignettes", href: "/osce" },
    ],
  },
];

function downloadCertificatePng(track: LmsTrack, completed: number) {
  const session = readStudySession();
  const studentName = session.displayName.trim() || "Cardiology Learner";
  const pct = Math.round((completed / track.steps.length) * 100);
  const dateLabel = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 760;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background ivory paper
  ctx.fillStyle = "#faf8f8";
  ctx.fillRect(0, 0, 1200, 760);

  // Outer crimson editorial frame
  ctx.strokeStyle = "#a30f2d";
  ctx.lineWidth = 10;
  ctx.strokeRect(28, 28, 1144, 704);

  ctx.strokeStyle = "#d4d4d4";
  ctx.lineWidth = 2;
  ctx.strokeRect(46, 46, 1108, 668);

  // Top crimson bar
  ctx.fillStyle = "#a30f2d";
  ctx.fillRect(46, 46, 1108, 14);

  ctx.textAlign = "center";

  // Brand heading
  ctx.fillStyle = "#a30f2d";
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillText("THE CARDIAC JOURNAL  ·  FREE CARDIOLOGY LMS", 600, 130);

  ctx.fillStyle = "#1c1c1c";
  ctx.font = "bold 48px Georgia, serif";
  ctx.fillText("Certificate of Study Progress", 600, 210);

  ctx.fillStyle = "#4a4a4a";
  ctx.font = "22px system-ui, sans-serif";
  ctx.fillText("This certifies that", 600, 275);

  ctx.fillStyle = "#1c1c1c";
  ctx.font = "bold 54px Georgia, serif";
  ctx.fillText(studentName, 600, 345);

  // Divider line
  ctx.strokeStyle = "#a30f2d";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(340, 372);
  ctx.lineTo(860, 372);
  ctx.stroke();

  ctx.fillStyle = "#4a4a4a";
  ctx.font = "22px system-ui, sans-serif";
  ctx.fillText("has completed", 600, 420);

  ctx.fillStyle = "#a30f2d";
  ctx.font = "bold 36px Georgia, serif";
  ctx.fillText(`${track.title} (${pct}%)`, 600, 476);

  ctx.fillStyle = "#4a4a4a";
  ctx.font = "19px system-ui, sans-serif";
  ctx.fillText(
    `${completed} of ${track.steps.length} guided modules  ·  ${session.streak}-day study streak  ·  ${dateLabel}`,
    600,
    530
  );

  // Decorative ECG flat-pulse line
  ctx.strokeStyle = "#a30f2d";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(320, 600);
  ctx.lineTo(540, 600);
  ctx.lineTo(558, 580);
  ctx.lineTo(574, 622);
  ctx.lineTo(592, 548);
  ctx.lineTo(612, 634);
  ctx.lineTo(626, 600);
  ctx.lineTo(880, 600);
  ctx.stroke();

  ctx.fillStyle = "#7a7a7a";
  ctx.font = "15px system-ui, sans-serif";
  ctx.fillText(
    "Self-paced educational progress record — strictly for academic study, not a clinical license or accredited degree.",
    600,
    668
  );

  const link = document.createElement("a");
  link.download = `the-cardiac-journal-${track.id}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export function LmsTracksSection() {
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>({});
  const [importMsg, setImportMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(TRACKS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Record<string, boolean>;
          if (parsed && typeof parsed === "object") setDoneMap(parsed);
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const toggleStep = (stepId: string) => {
    const next = { ...doneMap, [stepId]: !doneMap[stepId] };
    setDoneMap(next);
    try {
      window.localStorage.setItem(TRACKS_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const exportBackup = () => {
    const data: Record<string, unknown> = {
      app: "the-cardiac-journal",
      version: 1,
      exportedAt: new Date().toISOString(),
      stores: {} as Record<string, string>,
    };
    const stores = data.stores as Record<string, string>;
    try {
      for (const key of BACKUP_KEYS) {
        const val = window.localStorage.getItem(key);
        if (val !== null) stores[key] = val;
      }
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `tcj-progress-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setImportMsg({ ok: true, text: "Backup JSON downloaded successfully." });
    } catch {
      setImportMsg({ ok: false, text: "Could not export local progress." });
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > 262_144) {
      setImportMsg({ ok: false, text: "File too large (max 256 KB)." });
      return;
    }

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        app?: string;
        stores?: Record<string, unknown>;
      };
      if (
        parsed.app !== "the-cardiac-journal" ||
        !parsed.stores ||
        typeof parsed.stores !== "object"
      ) {
        throw new Error("Invalid backup format.");
      }

      let restored = 0;
      for (const key of BACKUP_KEYS) {
        const raw = parsed.stores[key];
        if (typeof raw === "string") {
          // Verify string is valid JSON before saving
          JSON.parse(raw);
          window.localStorage.setItem(key, raw);
          restored += 1;
        }
      }

      if (restored === 0) {
        throw new Error("No valid progress keys found.");
      }

      const rawTracks = window.localStorage.getItem(TRACKS_KEY);
      if (rawTracks) {
        setDoneMap(JSON.parse(rawTracks) as Record<string, boolean>);
      }
      window.dispatchEvent(new CustomEvent("tcj-session-updated"));
      setImportMsg({
        ok: true,
        text: `Restored ${restored} progress stores. Reloading dashboard recommended if flashcards/bookmarks changed.`,
      });
    } catch {
      setImportMsg({
        ok: false,
        text: "Invalid or corrupted backup JSON file.",
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Guided Learning Tracks */}
      <section className="space-y-5">
        <div>
          <p className="overline-label text-primary">LMS Course Paths</p>
          <h2 className="mt-1 font-serif text-2xl">Guided Learning Tracks</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Follow step-by-step study tracks, check off completed labs, and
            download a printable PNG progress certificate anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {TRACKS.map((track) => {
            const completed = track.steps.filter((s) => doneMap[s.id]).length;
            const pct = Math.round((completed / track.steps.length) * 100);
            const finished = completed === track.steps.length;

            return (
              <article
                key={track.id}
                className="flex flex-col justify-between border border-border border-t-4 border-t-primary bg-surface p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="overline-label text-[10px] text-text-secondary">
                      {track.level}
                    </span>
                    <Badge variant={finished ? "success" : "brand"} uppercase>
                      {finished ? "Completed" : `${pct}%`}
                    </Badge>
                  </div>
                  <h3 className="mt-2 font-serif text-xl">{track.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                    {track.description}
                  </p>

                  <div className="mt-4 h-1.5 w-full overflow-hidden border border-border bg-background">
                    <div
                      className="h-full bg-primary transition-[width] duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <ul className="mt-4 space-y-2">
                    {track.steps.map((step) => (
                      <li
                        key={step.id}
                        className="flex items-start justify-between gap-2 border border-border bg-background px-2.5 py-2 text-xs"
                      >
                        <label className="flex cursor-pointer items-start gap-2">
                          <input
                            type="checkbox"
                            checked={Boolean(doneMap[step.id])}
                            onChange={() => toggleStep(step.id)}
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[var(--color-primary)]"
                          />
                          <span
                            className={
                              doneMap[step.id]
                                ? "text-text-secondary line-through"
                                : "text-text-primary"
                            }
                          >
                            {step.label}
                          </span>
                        </label>
                        <Link
                          href={step.href}
                          aria-label={`Open ${step.label}`}
                          className="shrink-0 pt-0.5 text-primary hover:underline"
                        >
                          <ArrowRightIcon width={12} height={12} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => downloadCertificatePng(track, completed)}
                  className="mt-5 inline-flex min-h-[42px] w-full items-center justify-center border-2 border-primary bg-primary-bg px-4 text-xs font-semibold text-text-on-primary transition-colors hover:bg-primary-bg-hover"
                >
                  Download Progress Certificate (PNG)
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Export / Import Progress JSON */}
      <section className="border border-border bg-surface p-5 md:p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="overline-label text-primary">Portable backup</p>
            <h2 className="mt-1 font-serif text-xl">
              Export / Import Progress JSON
            </h2>
            <p className="mt-1 text-xs text-text-secondary">
              Move your session, streak, bookmarks, SM-2 flashcards, and track
              progress between phone and laptop — zero login or database needed.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={exportBackup}
              className="min-h-[40px] border-2 border-primary bg-primary-bg px-4 text-xs font-semibold text-text-on-primary hover:bg-primary-bg-hover"
            >
              Export Backup JSON
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="min-h-[40px] border border-border bg-background px-4 text-xs font-semibold text-text-primary hover:border-primary hover:text-primary"
            >
              Import Backup JSON
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        {importMsg && (
          <p
            role="status"
            className={`mt-3 text-xs font-semibold ${
              importMsg.ok ? "text-success" : "text-error"
            }`}
          >
            {importMsg.text}
          </p>
        )}
      </section>
    </div>
  );
}
