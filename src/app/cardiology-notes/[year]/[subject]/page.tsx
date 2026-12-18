import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Accordion } from "@/components/Accordion";
import { Badge } from "@/components/Badge";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import {
  DriveLoadingSkeleton,
  SubjectDriveSection,
} from "@/components/DriveSections";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/Icons";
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
      <div className="mb-8 border border-border bg-surface px-4 lg:hidden">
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
        {/* Desktop Left Sidebar */}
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

        {/* Google Drive Library column */}
        <article className="min-w-0 lg:col-span-9">
          <div className="border border-border bg-surface p-6 md:p-10">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="brand">{note.year}</Badge>
              <Badge variant="neutral">Google Drive library</Badge>
            </div>

            <h1 className="mt-4">{note.title}</h1>
            <p className="mt-4 max-w-[65ch] text-[17px] leading-relaxed text-text-secondary">
              {note.summary}
            </p>

            <div className="mt-8 border-t border-border pt-8">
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
            </div>

            <p className="mt-8 border-t border-border pt-4 text-xs text-text-secondary">
              Educational content only — not for patient diagnosis or treatment.
            </p>

            {/* Previous / Next subject links */}
            <nav
              aria-label="Subject navigation"
              className="mt-6 grid grid-cols-1 gap-4 border-t border-border pt-6 sm:grid-cols-2"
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
      </div>
    </div>
  );
}
