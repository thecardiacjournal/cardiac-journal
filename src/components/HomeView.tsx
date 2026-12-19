import Link from "next/link";
import { Badge } from "@/components/Badge";
import { BrandLogo } from "@/components/BrandLogo";
import { ButtonLink } from "@/components/Button";
import { SectionCard } from "@/components/Card";
import { Callout } from "@/components/Callout";
import { EcgWaveformSvg } from "@/components/diagrams/EcgWaveformSvg";
import { ArrowRightIcon } from "@/components/Icons";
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
      "Visual cardiology animations and teaching videos explaining key mechanisms — new modules coming soon.",
    href: "/animation-lab",
    ctaLabel: "Open Animation Lab",
  },
];

export function HomeView() {
  return (
    <div>
      {/* Hero section */}
      <section className="border-b border-border bg-surface">
        <div className="page-container py-16 md:py-20 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3.5">
                <BrandLogo
                  sizeClass="h-12 w-12 md:h-14 md:w-14"
                  width={56}
                  height={56}
                  decorative
                />
                <p className="overline-label text-primary">
                  Welcome to The Cardiac Journal
                </p>
              </div>
              <h1 className="mt-4 text-text-primary">{SITE.name}</h1>
              <h2 className="mt-4 font-serif text-[1.375rem] font-bold text-text-secondary md:text-[1.5rem]">
                {SITE.tagline}
              </h2>
              <p className="mt-5 max-w-[60ch] text-[17px] leading-relaxed text-text-secondary md:text-[18px]">
                A dedicated academic workspace for cardiac care technology
                students. Study organized year-wise notes, review previous year
                questions (PYQs), interpret electrocardiogram (ECG) and
                echocardiography (echo) schematics, and test your readiness in
                one calm, focused library.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <ButtonLink href="/cardiology-notes" variant="primary">
                  Open notes
                </ButtonLink>
                <ButtonLink href="/ai-mock-tests" variant="secondary">
                  Start a mock test
                </ButtonLink>
              </div>
            </div>

            <div className="lg:col-span-5">
              <figure className="border border-border bg-background p-4">
                <EcgWaveformSvg
                  waveformId="nsr"
                  title="Normal sinus rhythm baseline reference"
                  compact
                />
                <figcaption className="mt-3 flex items-center justify-between gap-2 text-xs text-text-secondary">
                  <span>Baseline reference: Normal sinus rhythm (72 beats/min)</span>
                  <Link
                    href="/ecg-library"
                    className="prose-link whitespace-nowrap font-semibold"
                  >
                    Open ECG Library
                  </Link>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Primary hub navigation grid */}
      <section className="section-spacing border-b border-border">
        <div className="page-container">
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

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {HUB_SECTIONS.map((item) => (
              <SectionCard
                key={item.href}
                href={item.href}
                overline={item.overline}
                title={item.title}
                description={item.description}
                ctaLabel={item.ctaLabel}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Latest Updates (adapted from olddesign/code.md) */}
      <section className="section-spacing border-b border-border bg-surface">
        <div className="page-container">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="overline-label text-primary">What is current</p>
              <h2 className="mt-2">Latest updates</h2>
            </div>
            <p className="text-sm text-text-secondary">
              New resources and library additions across The Cardiac Journal.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {LATEST_UPDATES.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between border border-border border-t-2 border-t-primary bg-background p-6"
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
                <p className="overline-label text-primary">The next chapter</p>
                <Badge variant="neutral" uppercase>
                  In development
                </Badge>
              </div>
              <h2 className="mt-3">Cath Lab Case Studies</h2>
              <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-text-secondary">
                An upcoming clinical learning space focused on cardiac
                catheterization laboratory cases, procedural understanding,
                hemodynamic pressure waveforms, and cardiovascular case-based
                revision.
              </p>
              <Link
                href="/cardiology-notes/third-year/advance"
                className="prose-link mt-5 inline-flex items-center gap-1.5 text-sm font-semibold"
              >
                <span>Read Advance Cath Lab preparation notes</span>
                <ArrowRightIcon width={15} height={15} />
              </Link>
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
