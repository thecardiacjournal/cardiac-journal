import type { Metadata } from "next";
import { Badge } from "@/components/Badge";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SectionCard } from "@/components/Card";
import { Callout } from "@/components/Callout";
import { NOTES_HIERARCHY } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cardiology Notes",
  description:
    "Browse structured Second Year and Third Year Cardiology Notes for cardiac care technology students.",
};

export default function CardiologyNotesPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Cardiology Notes" }]} />

      <header className="max-w-[720px]">
        <p className="overline-label text-primary">Academic libraries</p>
        <h1 className="mt-3">Cardiology Notes</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Choose your study year to access subject-wise lecture presentations,
          handwritten notes, typed notes, and examination preparation files
          loaded live from Google Drive.
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {NOTES_HIERARCHY.map((group) => (
          <SectionCard
            key={group.year}
            href={group.href}
            overline="Study year"
            title={group.year}
            badge={
              <Badge variant="brand">
                {group.subjects.length} subjects
              </Badge>
            }
            description={`Includes: ${group.subjects
              .map((subject) => subject.label)
              .join(", ")}.`}
            ctaLabel={`Open ${group.year} notes`}
          />
        ))}
      </div>

      <section className="mt-12 border-t border-border pt-10">
        <h2 className="mb-6">Examination preparation libraries</h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <SectionCard
            href="/cardiology-notes/second-year-exam-preparation"
            overline="Exam prep"
            title="Second Year Exam Preparation"
            description="Previous year questions (PYQs) and most repeated topics organized across all four Second Year subjects."
            ctaLabel="Open Second Year exam prep"
          />
          <SectionCard
            href="/cardiology-notes/third-year-exam-preparation"
            overline="Exam prep"
            title="Third Year Exam Preparation"
            description="High-yield examination questions and revision priorities covering Advance, Applied, and Clinical papers."
            ctaLabel="Open Third Year exam prep"
          />
        </div>
      </section>

      <Callout type="clinical-note" className="mt-12 max-w-[720px]">
        Notes follow generic-first drug naming, define clinical abbreviations on
        first use, include both SI and conventional units where applicable, and
        cite standard textbooks and society guidelines.
      </Callout>
    </div>
  );
}
