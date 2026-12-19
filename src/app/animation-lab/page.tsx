import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CardiacCycle3D } from "@/components/CardiacCycle3D";
import { ConductionSystemModule } from "@/components/ConductionSystemModule";
import {
  DriveLoadingSkeleton,
  YouTubeVideosSection,
} from "@/components/DriveSections";

export const metadata: Metadata = {
  title: "Animation Lab",
  description:
    "Interactive 3D cardiac cycle simulation, valve dynamics, synchronized Lead II ECG, Wiggers pressure curves, and cardiology teaching videos.",
};

export default function AnimationLabPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Animation Lab" }]} />

      <header className="mb-8 max-w-[720px]">
        <p className="overline-label text-primary">Visual learning</p>
        <h1 className="mt-3">Animation Lab</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Explore interactive 3D cardiology models alongside upcoming visual
          lectures. Rotate, zoom, enable cutaway view, scrub through each phase,
          and listen to synchronized S1/S2 heart sounds.
        </p>
      </header>

      <CardiacCycle3D />

      <ConductionSystemModule />

      <Suspense
        fallback={
          <div className="mt-14">
            <DriveLoadingSkeleton label="Loading videos…" />
          </div>
        }
      >
        <YouTubeVideosSection
          title="Video lectures & animations"
          description="Watch additional visual explanations directly inside The Cardiac Journal."
          emptyMessage="Additional video lectures and animations are coming soon."
        />
      </Suspense>
    </div>
  );
}
