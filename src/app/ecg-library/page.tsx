import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Callout } from "@/components/Callout";
import { EcgLibraryClient } from "@/components/EcgLibraryClient";

export const metadata: Metadata = {
  title: "ECG Library",
  description:
    "Explore calibrated electrocardiogram (ECG) reference strips with key findings, intervals, and step-by-step interpretation guides.",
};

export default function EcgLibraryPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "ECG Library" }]} />

      <header className="mb-10 max-w-[720px]">
        <p className="overline-label text-primary">Diagnostic library</p>
        <h1 className="mt-3">ECG Library</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Synthetic, anonymized electrocardiogram (ECG) rhythm strips designed
          for systematic study. Filter by category or difficulty, then inspect
          each strip with zoom and step-by-step interpretation notes.
        </p>
      </header>

      <EcgLibraryClient />

      <Callout type="clinical-note" title="Privacy and educational notice" className="mt-12 max-w-[720px]">
        Every strip in this library is a synthetic educational tracing with no
        patient names, dates of birth, or hospital identifiers. Always confirm
        clinical decisions using a calibrated 12-lead ECG and institutional
        protocols.
      </Callout>
    </div>
  );
}
