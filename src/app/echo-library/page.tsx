import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Callout } from "@/components/Callout";
import {
  DriveLoadingSkeleton,
  EchoDriveSection,
} from "@/components/DriveSections";
import { EchoLibraryClient } from "@/components/EchoLibraryClient";

export const metadata: Metadata = {
  title: "Echo Library",
  description:
    "Explore standard transthoracic echocardiography (echo) views, M-mode tracings, Doppler schematics, and normal reference ranges.",
};

export default function EchoLibraryPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Echo Library" }]} />

      <header className="mb-10 max-w-[720px]">
        <p className="overline-label text-primary">Cardiac imaging</p>
        <h1 className="mt-3">Echo Library</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Directly labeled transthoracic echocardiography (echo) schematics
          covering acoustic windows, anatomical landmarks, tabular reference
          measurements, and Doppler interpretation steps.
        </p>
      </header>

      <EchoLibraryClient />

      <Suspense
        fallback={
          <div className="mt-14">
            <DriveLoadingSkeleton label="Loading Echo loops and images from Google Drive…" />
          </div>
        }
      >
        <EchoDriveSection />
      </Suspense>

      <Callout type="clinical-note" title="Anonymized educational media" className="mt-12 max-w-[720px]">
        Reference diagrams contain zero patient identifiers. When uploading Echo
        videos or stills to Google Drive, verify all patient identifiers are
        removed before publishing.
      </Callout>
    </div>
  );
}
