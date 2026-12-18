import Link from "next/link";
import type { ReactNode } from "react";
import { Accordion } from "@/components/Accordion";
import { Badge } from "@/components/Badge";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ButtonLink } from "@/components/Button";
import { Callout } from "@/components/Callout";
import type { ExamPrepTopic } from "@/content/notes";

export function ExamPrepView({
  year,
  title,
  description,
  topics,
  notesHref,
  siblingHref,
  siblingLabel,
  driveSection,
}: {
  year: "Second Year" | "Third Year";
  title: string;
  description: string;
  topics: ExamPrepTopic[];
  notesHref: string;
  siblingHref: string;
  siblingLabel: string;
  driveSection?: ReactNode;
}) {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs
        items={[
          { label: "Cardiology Notes", href: "/cardiology-notes" },
          { label: title },
        ]}
      />

      <header className="max-w-[720px]">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand">{year}</Badge>
          <Badge variant="neutral">PYQs &amp; repeated questions</Badge>
        </div>
        <h1 className="mt-4">{title}</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          {description}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/ai-mock-tests" variant="primary">
            Start a mock test
          </ButtonLink>
          <ButtonLink href={notesHref} variant="secondary">
            Open {year} notes
          </ButtonLink>
        </div>
      </header>

      <section className="mt-12 max-w-[900px]">
        <h2 className="mb-4">Resources grouped by subject</h2>
        <div className="border border-border bg-surface px-5 md:px-6">
          <Accordion
            className="border-t-0"
            defaultOpenId={topics[0]?.subject}
            items={topics.map((topic) => ({
              id: topic.subject,
              title: topic.subject,
              meta: `${topic.pyqs.length} PYQs · ${topic.mostRepeated.length} repeated topics`,
              content: (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-semibold uppercase tracking-[0.06em] text-primary">
                      Previous year questions (PYQs)
                    </h4>
                    <ol className="mt-2.5 list-decimal space-y-2 pl-5 text-[15px] leading-relaxed text-text-primary">
                      {topic.pyqs.map((q) => (
                        <li key={q}>{q}</li>
                      ))}
                    </ol>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold uppercase tracking-[0.06em] text-text-primary">
                      Most repeated examination topics
                    </h4>
                    <ul className="mt-2.5 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-text-primary">
                      {topic.mostRepeated.map((q) => (
                        <li key={q}>{q}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2">
                    <Link
                      href={topic.subjectHref}
                      className="prose-link text-sm font-semibold"
                    >
                      Review full notes for {topic.subject}
                    </Link>
                  </div>
                </div>
              ),
            }))}
          />
        </div>
      </section>

      {driveSection && (
        <section className="mt-14 border-t border-border pt-10 max-w-[900px]">
          <p className="overline-label text-primary">Google Drive archive</p>
          <h2 className="mt-2 mb-6">Uploaded PYQs &amp; exam papers</h2>
          {driveSection}
        </section>
      )}

      <div className="mt-10 max-w-[720px]">
        <Callout type="exam-tip" title="Exam strategy">
          Practice drawing labeled diagrams (standard 12-lead placement,
          coronary territories, and normal pressure waveforms) alongside
          generic drug tables. Need the other year?{" "}
          <Link href={siblingHref} className="prose-link font-semibold">
            View {siblingLabel}
          </Link>
          .
        </Callout>
      </div>
    </div>
  );
}
