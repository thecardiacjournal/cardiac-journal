import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Callout } from "@/components/Callout";
import {
  DriveLoadingSkeleton,
  EchoDriveSection,
  YouTubeVideosSection,
} from "@/components/DriveSections";

export const metadata: Metadata = {
  title: "Echo Library",
  description:
    "Echocardiography images, views, and upcoming video loops for cardiac care technology students.",
};

export default function EchoLibraryPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Echo Library" }]} />

      <header className="mb-10 max-w-[720px]">
        <p className="overline-label text-primary">Cardiac imaging</p>
        <h1 className="mt-3">Echo Library</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Review transthoracic echocardiography (echo) images and video cases
          curated for academic study. Choose an option and press{" "}
          <strong>View answer</strong> below each case to check your
          interpretation.
        </p>
      </header>

      <Suspense
        fallback={
          <DriveLoadingSkeleton label="Loading Echo images…" />
        }
      >
        <EchoDriveSection standalone />
      </Suspense>

      <Suspense
        fallback={
          <div className="mt-14">
            <DriveLoadingSkeleton label="Loading Echo videos…" />
          </div>
        }
      >
        <YouTubeVideosSection
          title="Video demonstrations"
          description="Step-by-step echocardiography loops and view breakdowns."
          sectionFilter="echo"
          emptyMessage="Echo video demonstrations are coming soon. Check back shortly for new clinical loops and walkthroughs."
        />
      </Suspense>

      <Callout
        type="clinical-note"
        title="Educational notice"
        className="mt-12 max-w-[720px]"
      >
        All imaging cases are anonymized and provided strictly for education
        and examination preparation.
      </Callout>
    </div>
  );
}
