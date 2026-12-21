import type { Metadata } from "next";
import { Suspense } from "react";
import { ActionPotentialModule } from "@/components/ActionPotentialModule";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CardiacCycle3D } from "@/components/CardiacCycle3D";
import { ConductionSystemModule } from "@/components/ConductionSystemModule";
import {
  DriveLoadingSkeleton,
  YouTubeVideosSection,
} from "@/components/DriveSections";
import { PressureVolumeLoopModule } from "@/components/PressureVolumeLoopModule";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Animation Lab",
  description:
    "Interactive 3D cardiac cycle simulation, conduction system pathway, cardiac action potential with antiarrhythmic drug targets, LV pressure–volume loop hemodynamics, and cardiology teaching videos.",
  keywords: [
    "cardiology animation lab",
    "3D cardiac cycle",
    "cardiac action potential simulator",
    "pressure volume loop interactive",
    "cardiac conduction system animation",
    "Vaughan Williams drug classes",
  ],
  alternates: {
    canonical: "/animation-lab",
  },
  openGraph: {
    type: "website",
    url: `${SITE.url}/animation-lab`,
    siteName: SITE.name,
    title: `Animation Lab | ${SITE.name}`,
    description:
      "Interactive 3D cardiac cycle, conduction pathway, action potential & drug targets, and LV pressure–volume loop simulator.",
  },
};

const LAB_JUMP_LINKS = [
  { label: "3D Cardiac Cycle", href: "#cardiac-cycle-3d" },
  { label: "Conduction System", href: "#conduction-system" },
  { label: "Action Potential", href: "#action-potential" },
  { label: "PV Loop & Hemodynamics", href: "#pv-loop" },
  { label: "Video Lectures", href: "#video-lectures" },
] as const;

export default function AnimationLabPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Animation Lab" }]} />

      <header className="mb-8 border border-border border-t-4 border-t-primary bg-surface p-6 md:p-10">
        <p className="overline-label text-primary">Visual learning</p>
        <h1 className="mt-2">Animation Lab</h1>
        <p className="mt-4 max-w-[740px] text-[17px] leading-relaxed text-text-secondary">
          Explore four interactive cardiology simulators alongside curated video
          lectures: inspect the 3D cardiac cycle with S1/S2 heart sounds, trace
          electrical conduction, compare ventricular vs. SA nodal action
          potentials with drug overlays, and morph the LV pressure–volume loop.
        </p>
        <nav
          aria-label="Animation Lab modules"
          className="mt-6 flex flex-wrap gap-2"
        >
          {LAB_JUMP_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex min-h-[38px] items-center border border-border bg-background px-3.5 text-xs font-semibold text-text-primary no-underline transition-colors hover:border-primary hover:text-primary"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </header>

      <div id="cardiac-cycle-3d" className="scroll-mt-24">
        <CardiacCycle3D />
      </div>

      <div id="conduction-system" className="scroll-mt-24">
        <ConductionSystemModule />
      </div>

      <ActionPotentialModule />

      <PressureVolumeLoopModule />

      <div id="video-lectures" className="scroll-mt-24">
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
    </div>
  );
}
