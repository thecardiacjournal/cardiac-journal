import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DashboardClient } from "@/components/DashboardClient";

export const metadata: Metadata = {
  title: "Study Dashboard & All Interactive Labs",
  description:
    "Track your exam countdown, daily study streak, pinned lab bookmarks, and syllabus checklist privately in your browser — plus quick access to all 18 interactive cardiology tools.",
  alternates: { canonical: "/dashboard" },
};

export default function DashboardPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Study Dashboard" }]} />
      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">Personal workspace</p>
        <h1 className="mt-2">Study Dashboard &amp; Lab Directory</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Zero login, zero database — your streak, exam countdown, syllabus
          progress, and starred labs live privately in your browser.
        </p>
      </header>
      <DashboardClient />
    </div>
  );
}
