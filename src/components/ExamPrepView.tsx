import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/Badge";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ButtonLink } from "@/components/Button";
import { Callout } from "@/components/Callout";

export function ExamPrepView({
  year,
  title,
  description,
  notesHref,
  siblingHref,
  siblingLabel,
  driveSection,
}: {
  year: "Second Year" | "Third Year";
  title: string;
  description: string;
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
          <Badge variant="neutral">Google Drive archive</Badge>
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

      {driveSection && (
        <section className="mt-12 max-w-[960px] border-t border-border pt-10">
          <p className="overline-label text-primary">Google Drive archive</p>
          <h2 className="mt-2 mb-6">PYQs &amp; exam papers by subject</h2>
          {driveSection}
        </section>
      )}

      <div className="mt-10 max-w-[720px]">
        <Callout type="exam-tip" title="Exam library updates">
          Previous year questions (PYQs) and most repeated question papers are
          pulled live from Google Drive as soon as they are uploaded. Need the
          other year?{" "}
          <Link href={siblingHref} className="prose-link font-semibold">
            View {siblingLabel}
          </Link>
          .
        </Callout>
      </div>
    </div>
  );
}
