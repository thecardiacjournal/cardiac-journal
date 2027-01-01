import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FlashcardsClient } from "@/components/FlashcardsClient";
import { LabQuickNav } from "@/components/LabQuickNav";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Spaced-Repetition Flashcards",
  description:
    "Interactive SM-2 spaced-repetition cardiology flashcards covering ECG criteria, Echo normals, Cath hemodynamics, Pharmacology antidotes, and Cardiac Cycle — saved locally with no account required.",
  keywords: [
    "cardiology flashcards",
    "spaced repetition ECG cards",
    "cardiac care technology viva cards",
    "echo normal values flashcards",
    "cath lab pressure flashcards",
  ],
  alternates: { canonical: "/flashcards" },
  openGraph: {
    type: "website",
    url: `${SITE.url}/flashcards`,
    siteName: SITE.name,
    title: `Spaced-Repetition Flashcards | ${SITE.name}`,
    description:
      "SM-2 cardiology flashcards for exams and viva prep — stored privately in your browser.",
  },
};

export default function FlashcardsPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Flashcards" }]} />

      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">Active recall</p>
        <h1 className="mt-2">Spaced-Repetition Flashcards</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Drill high-yield ECG criteria, echo cutoffs, cath lab pressures,
          pharmacology antidotes, and cardiac cycle values with SM-2 scheduling.
          Progress saves privately in your own browser — zero sign-up required.
        </p>
      </header>

      <FlashcardsClient />
      <LabQuickNav currentHref="/flashcards" />
    </div>
  );
}
