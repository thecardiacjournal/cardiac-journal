import type { Metadata } from "next";
import { AbgLabClient } from "@/components/AbgLabClient";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LabQuickNav } from "@/components/LabQuickNav";

export const metadata: Metadata = {
  title: "ABG & Acid–Base Interpreter",
  description:
    "Instant ICU arterial blood gas (ABG) interpreter with Anion Gap, Winter's formula, compensation check, and shock/COPD/diuretic presets.",
  alternates: { canonical: "/abg-lab" },
};

export default function AbgLabPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "ABG & Acid–Base Lab" }]} />
      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">ICU &amp; CCU Lab</p>
        <h1 className="mt-2">ABG &amp; Acid–Base Interpreter</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Enter pH, PaCO₂, HCO₃⁻, Na⁺, and Cl⁻ to detect primary acid–base
          disorders, calculate Anion Gap, and verify Winter&apos;s compensation.
        </p>
      </header>
      <AbgLabClient />
      <LabQuickNav currentHref="/abg-lab" />
    </div>
  );
}
