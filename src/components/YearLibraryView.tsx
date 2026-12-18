import Link from "next/link";
import { Badge } from "@/components/Badge";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SectionCard } from "@/components/Card";
import { Callout } from "@/components/Callout";
import { SUBJECT_NOTES } from "@/content/notes";

export function YearLibraryView({
  year,
  yearSlug,
  description,
  examPrepHref,
  examPrepLabel,
}: {
  year: "Second Year" | "Third Year";
  yearSlug: "second-year" | "third-year";
  description: string;
  examPrepHref: string;
  examPrepLabel: string;
}) {
  const subjects = SUBJECT_NOTES.filter((note) => note.yearSlug === yearSlug);

  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs
        items={[
          { label: "Cardiology Notes", href: "/cardiology-notes" },
          { label: year },
        ]}
      />

      <header className="max-w-[720px]">
        <p className="overline-label text-primary">Cardiology Notes</p>
        <h1 className="mt-3">{year}</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          {description}
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {subjects.map((subject) => (
          <SectionCard
            key={subject.slug}
            href={`/cardiology-notes/${yearSlug}/${subject.slug}`}
            overline={year}
            title={subject.title}
            badge={
              <Badge variant="neutral">
                {subject.estimatedReadMinutes} min read
              </Badge>
            }
            description={subject.summary}
            ctaLabel="Open notes"
          />
        ))}
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Callout type="exam-tip" title="Preparing for university examinations?">
            <p>
              Pair these subject notes with the dedicated{" "}
              <Link href={examPrepHref} className="prose-link font-semibold">
                {examPrepLabel}
              </Link>{" "}
              library featuring previous year questions (PYQs) and most repeated
              topics.
            </p>
          </Callout>
        </div>
        <div className="border border-border bg-surface p-5 lg:col-span-5">
          <p className="overline-label text-text-secondary">Resource formats</p>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            Each subject page tracks availability of lecture presentation
            outlines, handwritten note summaries, and typed reading guides.
          </p>
        </div>
      </div>
    </div>
  );
}
