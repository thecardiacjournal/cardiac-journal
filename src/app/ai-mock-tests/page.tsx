import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { MockTestClient } from "@/components/MockTestClient";

export const metadata: Metadata = {
  title: "AI Mock Tests",
  description:
    "Practice timed, topic-wise cardiology mock tests for Second Year and Third Year Cardiac Care Technology exams.",
};

export default function AiMockTestsPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "AI Mock Tests" }]} />

      <header className="mb-10 max-w-[720px]">
        <p className="overline-label text-primary">Practice &amp; revision</p>
        <h1 className="mt-3">AI Mock Tests</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Select a subject-wise practice test below. Every question is clearly
          labeled as AI-generated, includes a detailed explanation after you
          check your answer, and stays completely anonymous in your browser.
        </p>
      </header>

      <MockTestClient />
    </div>
  );
}
