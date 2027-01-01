import Link from "next/link";
import { Badge } from "@/components/Badge";
import { BrandLogo } from "@/components/BrandLogo";
import { ButtonLink } from "@/components/Button";
import { SectionCard } from "@/components/Card";
import { Callout } from "@/components/Callout";
import { CardiologyToolsStrip } from "@/components/CardiologyToolsStrip";
import { ContinueStudyingBar } from "@/components/ContinueStudyingBar";
import { DailyChallengeCard } from "@/components/DailyChallengeCard";
import { EcgTickerStrip } from "@/components/EcgTickerStrip";
import { HeroMonitor } from "@/components/HeroMonitor";
import { ArrowRightIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import { LATEST_UPDATES } from "@/content/updates";
import { SITE } from "@/lib/site";

const HUB_SECTIONS = [
  {
    overline: "Study library",
    title: "Cardiology Notes",
    description:
      "Second Year and Third Year subject libraries with lecture presentations, handwritten notes, and typed notes.",
    href: "/cardiology-notes",
    ctaLabel: "Open notes",
  },
  {
    overline: "Revision",
    title: "Exam Preparation",
    description:
      "Previous year questions (PYQs) and most repeated exam papers organized separately for Second Year and Third Year.",
    href: "/cardiology-notes/second-year-exam-preparation",
    ctaLabel: "Explore exam preparation",
  },
  {
    overline: "Diagnostics",
    title: "ECG Library",
    description:
      "Anonymized electrocardiogram (ECG) cases and reference strips for systematic rhythm study.",
    href: "/ecg-library",
    ctaLabel: "Browse the ECG Library",
  },
  {
    overline: "Cardiac imaging",
    title: "Echo Library",
    description:
      "Transthoracic echocardiography (echo) still frames, standard views, and upcoming video loops.",
    href: "/echo-library",
    ctaLabel: "Browse the Echo Library",
  },
  {
    overline: "Assessment",
    title: "AI Mock Tests",
    description:
      "Timed, topic-wise practice assessments with instant explanations, semantic feedback, and clear AI-generated labeling.",
    href: "/ai-mock-tests",
    ctaLabel: "Start a mock test",
  },
  {
    overline: "Visual learning",
    title: "Animation Lab",
    description:
      "Interactive 3D cardiac cycle simulation with valve dynamics, ECG sync, pressure curves, and heart sounds.",
    href: "/animation-lab",
    ctaLabel: "Open Animation Lab",
  },
];

export function HomeView() {
  return (
    <div>
      {/* Hero section */}
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div className="page-container py-14 md:py-20 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div className="hero-stagger-1 flex items-center gap-3">
                <BrandLogo markOnly className="hero-logo-beat h-10 w-auto md:h-12" />
                <p className="overline-label text-primary">
                  Welcome to The Cardiac Journal
                </p>
              </div>
              <h1 className="hero-stagger-2 mt-4 text-text-primary">{SITE.name}</h1>
              <h2 className="hero-stagger-2 mt-4 font-serif text-[1.375rem] font-bold text-text-secondary md:text-[1.5rem]">
                {SITE.tagline}
              </h2>
              <p className="hero-stagger-3 mt-5 max-w-[60ch] text-[17px] leading-relaxed text-text-secondary md:text-[18px]">
                A dedicated academic workspace for cardiac care technology
                students. Study organized year-wise notes, review previous year
                questions (PYQs), interpret electrocardiogram (ECG) and
                echocardiography (echo) cases, and test your readiness in
                one calm, focused library.
              </p>

              <div className="hero-stagger-4 mt-8 flex flex-wrap items-center gap-4">
                <ButtonLink href="/cardiology-notes" variant="primary">
                  Open notes
                </ButtonLink>
                <ButtonLink href="/ecg-lab" variant="secondary">
                  Launch ECG Lab
                </ButtonLink>
              </div>

              {/* Quick animated stat highlights */}
              <div className="hero-stagger-4 mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { value: "39", label: "Live ECG Patterns", href: "/ecg-lab" },
                  { value: "2", label: "Interactive Labs", href: "/animation-lab" },
                  { value: "7", label: "CCT Subjects", href: "/cardiology-notes" },
                  { value: "Free", label: "Mock Tests & Bot", href: "/ai-mock-tests" },
                ].map((stat) => (
                  <Link
                    key={stat.label}
                    href={stat.href}
                    className="interactive-card group block border border-border bg-background px-3.5 py-2.5 no-underline"
                  >
                    <span className="block font-serif text-lg font-bold tabular-nums text-primary transition-transform duration-150 group-hover:translate-x-0.5">
                      {stat.value}
                    </span>
                    <span className="mt-0.5 block text-[11px] font-medium text-text-secondary">
                      {stat.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="hero-stagger-3 relative lg:col-span-5">
              {/* Soft breathing cardiac aura behind live monitor */}
              <div
                aria-hidden="true"
                className="hero-monitor-aura pointer-events-none absolute -inset-6 z-0"
              />
              <div className="relative z-10">
                <HeroMonitor />
              </div>
            </div>
          </div>
        </div>

        {/* Sweeping pulse highlight along hero bottom border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden"
        >
          <div className="hero-scan-beam h-full w-1/3 bg-gradient-to-r from-transparent via-primary to-transparent" />
        </div>
      </section>

      {/* Smooth scrolling reference ticker */}
      <EcgTickerStrip />

      {/* Returning zero-login session bar */}
      <ContinueStudyingBar />

      {/* Daily Clinical Challenge */}
      <section className="border-b border-border py-10 md:py-12">
        <div className="page-container">
          <Reveal>
            <DailyChallengeCard />
          </Reveal>
        </div>
      </section>

      {/* Primary hub navigation grid */}
      <section className="section-spacing border-b border-border">
        <div className="page-container">
          <Reveal>
            <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="overline-label text-primary">Explore the journal</p>
                <h2 className="mt-2">Learning, organized by study path</h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-text-secondary">
                Choose your year, subject, or diagnostic library below. Every
                section follows the same structured academic layout.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {HUB_SECTIONS.map((item, idx) => (
              <Reveal key={item.href} delayMs={idx * 60} className="h-full">
                <SectionCard
                  href={item.href}
                  overline={item.overline}
                  title={item.title}
                  description={item.description}
                  ctaLabel={item.ctaLabel}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Clinical Labs, Emergency & ICU Showcase */}
      <section className="section-spacing border-b border-border bg-surface">
        <div className="page-container">
          <Reveal>
            <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="overline-label text-primary">
                  Interactive labs · Offline ready
                </p>
                <h2 className="mt-2">Emergency, ICU &amp; Clinical Trainers</h2>
              </div>
              <Link
                href="/dashboard"
                className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 border-2 border-primary bg-primary-bg px-5 text-sm font-semibold text-text-on-primary no-underline hover:bg-primary-bg-hover"
              >
                <span>Open All 19 Labs &amp; Dashboard</span>
                <ArrowRightIcon width={15} height={15} />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                overline: "Acute Care · CCU",
                title: "Emergency & ICU Guide",
                href: "/emergency-icu",
                description:
                  "Mock Code Blue timer, 5 H's & 5 T's, tachy/brady flows, STEMI targets, vasopressor infusion calculator & reversals.",
                ctaLabel: "Open Emergency Guide",
              },
              {
                overline: "Stratification",
                title: "Clinical Risk Scores",
                href: "/risk-scores",
                description:
                  "Instant CHA₂DS₂-VASc, HAS-BLED, TIMI, Wells PE, Killip, NYHA & SCAI shock grading.",
                ctaLabel: "Calculate Scores",
              },
              {
                overline: "ICU Lab",
                title: "ABG & Acid–Base Interpreter",
                href: "/abg-lab",
                description:
                  "Primary disorder, Anion Gap, Winter's formula & compensation check with bedside presets.",
                ctaLabel: "Interpret ABG",
              },
              {
                overline: "Auscultation",
                title: "Heart Sounds & Murmur Lab",
                href: "/heart-sounds",
                description:
                  "Real-time Web Audio synthesis for S1/S2, S3/S4, AS, MR, MS, AR & PDA with phonocardiogram.",
                ctaLabel: "Listen Live",
              },
              {
                overline: "Formula Lab",
                title: "Calculators Suite",
                href: "/calculators",
                description:
                  "HR, QTc (Bazett/Fridericia), MAP, Fick CO, SVR, PVR, Qp:Qs, EF, AVA, BSA & LAVI.",
                ctaLabel: "Open Calculators",
              },
              {
                overline: "Active Recall",
                title: "Flashcards (SM-2)",
                href: "/flashcards",
                description:
                  "Spaced-repetition viva deck saved privately in your browser — zero account required.",
                ctaLabel: "Start Flashcards",
              },
            ].map((lab, idx) => (
              <Reveal key={lab.href} delayMs={idx * 50} className="h-full">
                <SectionCard
                  href={lab.href}
                  overline={lab.overline}
                  title={lab.title}
                  description={lab.description}
                  ctaLabel={lab.ctaLabel}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive bedside tools & clinical references */}
      <Reveal>
        <CardiologyToolsStrip />
      </Reveal>

      {/* Latest Updates */}
      <section className="section-spacing border-b border-border bg-surface">
        <div className="page-container">
          <Reveal>
            <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="overline-label text-primary">What is current</p>
                <h2 className="mt-2">Latest updates</h2>
              </div>
              <p className="text-sm text-text-secondary">
                New resources and library additions across The Cardiac Journal.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {LATEST_UPDATES.map((item, idx) => (
              <Reveal key={item.id} delayMs={idx * 70} className="h-full">
                <article
                  className="interactive-card flex h-full flex-col justify-between border border-border border-t-2 border-t-primary bg-background p-6"
                >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="overline-label text-text-secondary">
                      {item.category}
                    </span>
                    <Badge variant="brand" uppercase>
                      {item.status}
                    </Badge>
                  </div>
                  <h3 className="font-serif text-lg font-bold leading-snug text-text-primary">
                    <Link
                      href={item.href}
                      className="no-underline hover:text-primary hover:underline underline-offset-4"
                    >
                      {item.title}
                    </Link>
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-text-secondary">
                  <span>{item.date}</span>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 font-semibold text-primary hover:underline underline-offset-4"
                  >
                    <span>View</span>
                    <ArrowRightIcon width={14} height={14} />
                  </Link>
                </div>
              </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming feature + About & Disclaimer */}
      <section className="section-spacing">
        <div className="page-container">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="border border-border border-l-4 border-l-primary bg-surface p-6 md:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="overline-label text-primary">Now live</p>
                <Badge variant="success" uppercase>
                  Live interactive labs
                </Badge>
              </div>
              <h2 className="mt-3">Cath Lab Hemodynamics &amp; Angiography</h2>
              <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-text-secondary">
                Explore interactive RA → Ao catheter pullback waveforms,
                coronary angiography gantry views (including Spider View), and
                IABP timing error simulations — all 100% free and offline-ready.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link
                  href="/cath-lab"
                  className="inline-flex min-h-[40px] items-center gap-1.5 border border-primary bg-primary-tint px-4 text-sm font-semibold text-primary no-underline hover:bg-primary-bg hover:text-text-on-primary"
                >
                  <span>Cath Lab Trainer</span>
                  <ArrowRightIcon width={14} height={14} />
                </Link>
                <Link
                  href="/angiography"
                  className="inline-flex min-h-[40px] items-center border border-border bg-background px-4 text-sm font-semibold text-text-primary no-underline hover:border-primary hover:text-primary"
                >
                  Angiography Views
                </Link>
                <Link
                  href="/iabp-lab"
                  className="inline-flex min-h-[40px] items-center border border-border bg-background px-4 text-sm font-semibold text-text-primary no-underline hover:border-primary hover:text-primary"
                >
                  IABP Timing Lab
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-6 lg:col-span-5">
              <Callout type="clinical-note" title="Educational purpose">
                <p>{SITE.disclaimerShort}</p>
                <p className="mt-3">
                  <Link href="/about" className="prose-link font-semibold">
                    About The Cardiac Journal
                  </Link>{" "}
                  ·{" "}
                  <Link href="/disclaimer" className="prose-link font-semibold">
                    Full disclaimer
                  </Link>
                </p>
              </Callout>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
