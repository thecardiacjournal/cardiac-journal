import type { Metadata } from "next";
import { AnimationLabClient } from "@/components/AnimationLabClient";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Animation Lab",
  description:
    "Interactive silent cardiology animations with step-by-step transcripts covering the cardiac cycle, conduction pathway, and coronary supply.",
};

export default function AnimationLabPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Animation Lab" }]} />

      <header className="mb-10 max-w-[720px]">
        <p className="overline-label text-primary">Visual learning</p>
        <h1 className="mt-3">Animation Lab</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Step through core cardiovascular mechanisms at your own pace. All
          animations are silent, never autoplay, and respect reduced-motion
          system preferences.
        </p>
      </header>

      <AnimationLabClient />
    </div>
  );
}
