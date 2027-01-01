import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LabQuickNav } from "@/components/LabQuickNav";
import { OsceClient } from "@/components/OsceClient";

export const metadata: Metadata = {
  title: "OSCE & Clinical Case Vignette Trainer",
  description:
    "Interactive multi-step cardiac emergency OSCE cases: hypotensive RVMI, post-PCI tamponade, Torsades de Pointes, severe hyperkalemia, and SVT.",
  alternates: { canonical: "/osce" },
};

export default function OscePage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "OSCE Case Trainer" }]} />
      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">Clinical reasoning</p>
        <h1 className="mt-2">OSCE &amp; Clinical Case Trainer</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Practice realistic emergency and CCU vignettes step by step — choose
          the right bedside test, recognize traps, and get instant debriefs.
        </p>
      </header>
      <OsceClient />
      <LabQuickNav currentHref="/osce" />
    </div>
  );
}
