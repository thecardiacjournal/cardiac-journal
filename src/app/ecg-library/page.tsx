import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Callout } from "@/components/Callout";
import {
  DriveLoadingSkeleton,
  EcgDriveSection,
} from "@/components/DriveSections";

export const metadata: Metadata = {
  title: "ECG Library",
  description:
    "Explore anonymized electrocardiogram (ECG) cases and reference strips for cardiology study and exam revision.",
};

export default function EcgLibraryPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "ECG Library" }]} />

      <header className="mb-10 max-w-[720px]">
        <p className="overline-label text-primary">Diagnostic library</p>
        <h1 className="mt-3">ECG Library</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Browse anonymized electrocardiogram (ECG) cases and reference strips
          for systematic rhythm analysis. Press <strong>View answer</strong>{" "}
          below any case to check the interpretation and key findings.
        </p>
      </header>

      <Suspense
        fallback={
          <DriveLoadingSkeleton label="Loading ECG cases…" />
        }
      >
        <EcgDriveSection standalone />
      </Suspense>

      <Callout
        type="clinical-note"
        title="Educational notice"
        className="mt-12 max-w-[720px]"
      >
        All cases in this library are anonymized and intended strictly for
        cardiology education and examination preparation — not for patient
        diagnosis or clinical decision-making.
      </Callout>
    </div>
  );
}
