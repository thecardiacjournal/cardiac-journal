import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Accordion } from "@/components/Accordion";
import { Badge } from "@/components/Badge";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Callout } from "@/components/Callout";
import { DataTable } from "@/components/DataTable";
import {
  DriveLoadingSkeleton,
  SubjectDriveSection,
} from "@/components/DriveSections";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/Icons";
import { Tabs } from "@/components/Tabs";
import { SUBJECT_NOTES } from "@/content/notes";

export function generateStaticParams() {
  return SUBJECT_NOTES.map((note) => ({
    year: note.yearSlug,
    subject: note.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ year: string; subject: string }>;
}): Promise<Metadata> {
  const { year, subject } = await params;
  const note = SUBJECT_NOTES.find(
    (item) => item.yearSlug === year && item.slug === subject
  );
  if (!note) return { title: "Notes not found" };
  return {
    title: `${note.title} (${note.year})`,
    description: note.summary,
  };
}

export default async function SubjectNotePage({
  params,
}: {
  params: Promise<{ year: string; subject: string }>;
}) {
  const { year, subject } = await params;
  const note = SUBJECT_NOTES.find(
    (item) => item.yearSlug === year && item.slug === subject
  );

  if (!note) {
    notFound();
  }

  const sameYearNotes = SUBJECT_NOTES.filter(
    (item) => item.yearSlug === note.yearSlug
  );
  const currentIdx = sameYearNotes.findIndex((item) => item.slug === note.slug);
  const prevNote = currentIdx > 0 ? sameYearNotes[currentIdx - 1] : null;
  const nextNote =
    currentIdx < sameYearNotes.length - 1
      ? sameYearNotes[currentIdx + 1]
      : null;

  const contentsLinks = (
    <ul className="space-y-1">
      {sameYearNotes.map((item) => {
        const active = item.slug === note.slug;
        return (
          <li key={item.slug}>
            <Link
              href={`/cardiology-notes/${item.yearSlug}/${item.slug}`}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[44px] items-center border-l-2 px-3 py-2 text-sm leading-snug no-underline transition-colors duration-150 ease-out ${
                active
                  ? "border-primary bg-primary-tint font-semibold text-primary"
                  : "border-transparent text-text-secondary hover:border-border-strong hover:text-text-primary"
              }`}
            >
              {item.title}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs
        items={[
          { label: "Cardiology Notes", href: "/cardiology-notes" },
          { label: note.year, href: `/cardiology-notes/${note.yearSlug}` },
          { label: note.shortTitle },
        ]}
      />

      {/* Mobile / tablet Contents accordion */}
      <div className="mb-8 bg-surface px-4 lg:hidden border border-border">
        <Accordion
          className="border-t-0"
          items={[
            {
              id: "year-contents",
              title: "Contents",
              meta: `${note.year} subjects`,
              content: contentsLinks,
            },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Left Sidebar (240px equivalent) */}
        <aside
          aria-label={`${note.year} subjects`}
          className="hidden lg:col-span-3 lg:block"
        >
          <div className="sticky top-24 border border-border bg-surface p-4">
            <p className="overline-label mb-3 text-text-secondary">
              {note.year}
            </p>
            <nav>{contentsLinks}</nav>
            <div className="mt-5 border-t border-border pt-4">
              <Link
                href={note.examPrepAnchor}
                className="prose-link text-sm font-semibold"
              >
                {note.year} Exam Preparation
              </Link>
            </div>
          </div>
        </aside>

        {/* Reading column (max 720px) */}
        <article className="min-w-0 lg:col-span-7">
          <div className="max-w-[720px] border border-border bg-surface p-6 md:p-10">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="brand">{note.year}</Badge>
              <Badge variant="neutral">
                {note.estimatedReadMinutes} min read
              </Badge>
              <span className="text-xs text-text-secondary">
                Last reviewed {note.lastReviewed}
              </span>
            </div>

            <h1 className="mt-4">{note.title}</h1>
            <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
              {note.summary}
            </p>

            {/* Tabs: Notes / Resource Formats */}
            <div className="mt-8">
              <Tabs
                ariaLabel="Subject view"
                items={[
                  {
                    id: "notes",
                    label: "Notes",
                    content: (
                      <div>
                        {/* What you'll learn summary */}
                        <section className="mb-8 border border-border border-l-4 border-l-primary bg-background p-5">
                          <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.06em] text-primary">
                            What you&apos;ll learn
                          </h2>
                          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-text-primary">
                            {note.learningObjectives.map((obj) => (
                              <li key={obj}>{obj}</li>
                            ))}
                          </ul>
                        </section>

                        {/* Study sections */}
                        <div className="space-y-10">
                          {note.sections.map((section) => (
                            <section
                              key={section.id}
                              id={section.id}
                              className="scroll-mt-24"
                            >
                              <h2 className="border-b border-border pb-2">
                                {section.heading}
                              </h2>
                              <div className="mt-4 space-y-4">
                                {section.paragraphs.map((p, idx) => (
                                  <p
                                    key={idx}
                                    className="text-base leading-[1.65] text-text-primary"
                                  >
                                    {p}
                                  </p>
                                ))}
                              </div>

                              {section.bullets && (
                                <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-[1.65] text-text-primary">
                                  {section.bullets.map((bullet) => (
                                    <li key={bullet}>{bullet}</li>
                                  ))}
                                </ul>
                              )}

                              {section.table && (
                                <div className="mt-6">
                                  <DataTable
                                    caption={section.table.caption}
                                    columns={section.table.columns}
                                    rows={section.table.rows}
                                  />
                                </div>
                              )}

                              {section.callout && (
                                <Callout
                                  type={section.callout.type}
                                  title={section.callout.title}
                                  className="mt-6"
                                >
                                  {section.callout.body}
                                </Callout>
                              )}
                            </section>
                          ))}
                        </div>

                        {/* References */}
                        <section className="mt-10 border-t border-border pt-6">
                          <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.06em] text-text-secondary">
                            Sources &amp; references
                          </h2>
                          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-text-secondary">
                            {note.references.map((ref) => (
                              <li key={ref}>{ref}</li>
                            ))}
                          </ol>
                          <p className="mt-4 text-xs text-text-secondary">
                            Educational content only — not for patient diagnosis
                            or treatment. Last reviewed {note.lastReviewed}.
                          </p>
                        </section>
                      </div>
                    ),
                  },
                  {
                    id: "formats",
                    label: "Drive library & files",
                    content: (
                      <div className="space-y-6">
                        <Suspense
                          fallback={
                            <DriveLoadingSkeleton label="Loading files from Google Drive…" />
                          }
                        >
                          <SubjectDriveSection
                            yearSlug={note.yearSlug}
                            subjectSlug={note.slug}
                            subjectTitle={note.shortTitle}
                          />
                        </Suspense>

                        <div className="border-t border-border pt-6">
                          <p className="mb-3 text-sm text-text-secondary">
                            Tracked academic formats for this subject:
                          </p>
                          <div className="divide-y divide-border border border-border">
                            {note.resourceFormats.map((item) => (
                              <div
                                key={item.format}
                                className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center"
                              >
                                <div>
                                  <h3 className="font-sans text-base font-semibold text-text-primary">
                                    {item.format}
                                  </h3>
                                  <p className="mt-1 text-sm text-text-secondary">
                                    {item.detail}
                                  </p>
                                </div>
                                <Badge
                                  variant={
                                    item.status === "Available"
                                      ? "success"
                                      : "warning"
                                  }
                                >
                                  {item.status}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ),
                  },
                ]}
              />
            </div>

            {/* Previous / Next subject links */}
            <nav
              aria-label="Subject navigation"
              className="mt-10 grid grid-cols-1 gap-4 border-t border-border pt-6 sm:grid-cols-2"
            >
              {prevNote ? (
                <Link
                  href={`/cardiology-notes/${prevNote.yearSlug}/${prevNote.slug}`}
                  className="flex flex-col border border-border p-4 no-underline transition-colors duration-150 ease-out hover:border-primary"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary">
                    <ArrowLeftIcon width={14} height={14} />
                    Previous subject
                  </span>
                  <span className="mt-1.5 font-serif text-sm font-bold text-primary">
                    {prevNote.shortTitle}
                  </span>
                </Link>
              ) : (
                <div />
              )}
              {nextNote ? (
                <Link
                  href={`/cardiology-notes/${nextNote.yearSlug}/${nextNote.slug}`}
                  className="flex flex-col items-end border border-border p-4 text-right no-underline transition-colors duration-150 ease-out hover:border-primary"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary">
                    Next subject
                    <ArrowRightIcon width={14} height={14} />
                  </span>
                  <span className="mt-1.5 font-serif text-sm font-bold text-primary">
                    {nextNote.shortTitle}
                  </span>
                </Link>
              ) : (
                <div />
              )}
            </nav>
          </div>
        </article>

        {/* Right "On this page" outline on wide screens */}
        <aside className="hidden lg:col-span-2 lg:block">
          <div className="sticky top-24">
            <p className="overline-label mb-3 text-text-secondary">
              On this page
            </p>
            <ul className="space-y-2 border-l border-border pl-3 text-xs">
              {note.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="leading-snug text-text-secondary no-underline hover:text-primary hover:underline underline-offset-4"
                  >
                    {section.heading}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
