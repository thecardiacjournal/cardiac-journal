import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LabQuickNav } from "@/components/LabQuickNav";
import { LeadPlacementClient } from "@/components/LeadPlacementClient";

export const metadata: Metadata = {
  title: "ECG Lead Placement Guide",
  description:
    "Exact anatomical landmarks for standard 12-lead (V1–V6), right-sided (V3R–V6R), posterior (V7–V9), and Lewis leads plus limb-lead reversal detection.",
  alternates: { canonical: "/lead-placement" },
};

export default function LeadPlacementPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "ECG Lead Placement" }]} />
      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">ECG Acquisition</p>
        <h1 className="mt-2">ECG Lead Placement Guide</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Master exact intercostal landmarks for standard, right-sided,
          posterior, and Lewis leads — plus instant RA/LA reversal recognition.
        </p>
      </header>
      <LeadPlacementClient />
      <LabQuickNav currentHref="/lead-placement" />
    </div>
  );
}
