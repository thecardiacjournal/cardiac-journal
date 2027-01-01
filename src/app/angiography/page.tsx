import type { Metadata } from "next";
import { AngiographyClient } from "@/components/AngiographyClient";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LabQuickNav } from "@/components/LabQuickNav";

export const metadata: Metadata = {
  title: "Coronary Angiography Views Trainer",
  description:
    "Interactive guide to coronary angiography projections: RAO Caudal, RAO Cranial, LAO Cranial, Spider View (LAO Caudal), AP Cranial, and RCA views.",
  alternates: { canonical: "/angiography" },
};

export default function AngiographyPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Coronary Angiography Views" }]} />
      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">Cath Lab · Intervention</p>
        <h1 className="mt-2">Coronary Angiography Views Trainer</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Quickly memorize which gantry angle opens up the Left Main, Spider
          bifurcation, LAD, LCx, diagonals, RCA, PDA, and PLV branches.
        </p>
      </header>
      <AngiographyClient />
      <LabQuickNav currentHref="/angiography" />
    </div>
  );
}
