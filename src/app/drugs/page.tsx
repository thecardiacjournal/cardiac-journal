import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DrugsClient } from "@/components/DrugsClient";
import { LabQuickNav } from "@/components/LabQuickNav";

export const metadata: Metadata = {
  title: "Cardiology Drug Pocket Reference",
  description:
    "Searchable pocket sheet for antiarrhythmics, antiplatelets, anticoagulants, HFrEF GDMT, diuretics, and vasodilators — MOA, ECG effects, and antidotes.",
  alternates: { canonical: "/drugs" },
};

export default function DrugsPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Cardiology Drugs" }]} />
      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">Pharmacology</p>
        <h1 className="mt-2">Cardiology Drug Pocket Reference</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Instant search across essential cardiac drugs with mechanism of
          action, ECG effects, clinical pearls, and key reversal antidotes.
        </p>
      </header>
      <DrugsClient />
      <LabQuickNav currentHref="/drugs" />
    </div>
  );
}
