import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { IabpLabClient } from "@/components/IabpLabClient";
import { LabQuickNav } from "@/components/LabQuickNav";

export const metadata: Metadata = {
  title: "IABP Timing Error Simulator",
  description:
    "Compare normal 1:2 intra-aortic balloon pump (IABP) timing against Early Inflation, Late Inflation, Early Deflation, and Late Deflation.",
  alternates: { canonical: "/iabp-lab" },
};

export default function IabpLabPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "IABP Timing Lab" }]} />
      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">Mechanical Circulatory Support</p>
        <h1 className="mt-2">IABP Timing Error Simulator</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Master normal 1:2 arterial augmentation vs. the four classic
          intra-aortic balloon pump timing errors asked in CCU and Third Year
          exams.
        </p>
      </header>
      <IabpLabClient />
      <LabQuickNav currentHref="/iabp-lab" />
    </div>
  );
}
