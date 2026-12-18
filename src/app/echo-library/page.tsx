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
    "Live echocardiography images from Google Drive and YouTube video loops playable directly on the website.",
};

export default function EchoLibraryPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Echo Library" }]} />

      <header className="mb-10 max-w-[720px]">
        <p className="overline-label text-primary">Cardiac imaging</p>
        <h1 className="mt-3">Echo Library</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Echocardiography video loops hosted on your YouTube channel and played
          right on this website, paired with still frames and files pulled live
          from Google Drive.
        </p>
      </header>

      <Suspense
        fallback={
          <DriveLoadingSkeleton label="Loading Echo videos from Google Sheets…" />
        }
      >
        <YouTubeVideosSection
          standalone
          title="Echo videos"
          description="Videos stay hosted on your main YouTube channel and play embedded directly here. Add rows with Section set to Echo in your Videos sheet."
          sectionFilter="echo"
          emptyMessage="No Echo videos added yet. Add YouTube links with Section = Echo in your Videos Google Sheet."
        />
      </Suspense>

      <Suspense
        fallback={
          <div className="mt-14">
            <DriveLoadingSkeleton label="Loading Echo images from Google Drive…" />
          </div>
        }
      >
        <EchoDriveSection />
      </Suspense>

      <Callout
        type="clinical-note"
        title="Anonymized educational media"
        className="mt-12 max-w-[720px]"
      >
        When uploading Echo videos to YouTube or still frames to Google Drive,
        verify all patient identifiers are removed before publishing.
      </Callout>
    </div>
  );
}
