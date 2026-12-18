import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import {
  DriveLoadingSkeleton,
  YouTubeVideosSection,
} from "@/components/DriveSections";

export const metadata: Metadata = {
  title: "Animation Lab & Videos",
  description:
    "Cardiology video lectures and animations hosted on your YouTube channel and playable directly on The Cardiac Journal.",
};

export default function AnimationLabPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Animation Lab" }]} />

      <header className="mb-10 max-w-[720px]">
        <p className="overline-label text-primary">Visual learning</p>
        <h1 className="mt-3">Animation Lab &amp; Videos</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Cardiology animations and teaching videos hosted on your main YouTube
          channel and played directly inside the website via the connected
          Google Sheet.
        </p>
      </header>

      <Suspense
        fallback={
          <DriveLoadingSkeleton label="Loading videos from Google Sheets…" />
        }
      >
        <YouTubeVideosSection
          standalone
          title="All teaching videos & animations"
          description="Every video added to your Videos Google Sheet appears here automatically and plays directly inside this page."
          emptyMessage="No videos added yet. Add YouTube links to the Videos tab of your Google Sheet."
        />
      </Suspense>
    </div>
  );
}
