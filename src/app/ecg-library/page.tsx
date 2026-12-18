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
    "Live Google Drive library of anonymized electrocardiogram (ECG) reference strips and uploaded cases.",
};

export default function EcgLibraryPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "ECG Library" }]} />

      <header className="mb-10 max-w-[720px]">
        <p className="overline-label text-primary">Diagnostic library</p>
        <h1 className="mt-3">ECG Library</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Electrocardiogram (ECG) cases loaded directly from Google Drive. Every
          new image uploaded to the ECG Library folder appears here
          automatically.
        </p>
      </header>

      <Suspense
        fallback={
          <DriveLoadingSkeleton label="Loading ECG cases from Google Drive…" />
        }
      >
        <EcgDriveSection standalone />
      </Suspense>

      <Callout
        type="clinical-note"
        title="Privacy and educational notice"
        className="mt-12 max-w-[720px]"
      >
        When uploading educational ECG images to Google Drive, confirm all
        patient names, dates of birth, and hospital numbers are cropped or
        anonymized.
      </Callout>
    </div>
  );
}
