import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import {
  DriveLoadingSkeleton,
  YouTubeVideosSection,
} from "@/components/DriveSections";

export const metadata: Metadata = {
  title: "Animation Lab",
  description:
    "Cardiology animations and visual teaching videos for cardiac care technology students.",
};

export default function AnimationLabPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Animation Lab" }]} />

      <header className="mb-10 max-w-[720px]">
        <p className="overline-label text-primary">Visual learning</p>
        <h1 className="mt-3">Animation Lab</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Short visual animations and teaching videos explaining cardiac
          physiology, hemodynamics, and core clinical procedures.
        </p>
      </header>

      <Suspense
        fallback={
          <DriveLoadingSkeleton label="Loading videos…" />
        }
      >
        <YouTubeVideosSection
          standalone
          hideHeader
          title="Videos & animations"
          description="Watch visual explanations directly inside The Cardiac Journal."
          emptyMessage="Animations and video lectures are coming soon. We are currently preparing visual modules for Second Year and Third Year topics."
        />
      </Suspense>
    </div>
  );
}
