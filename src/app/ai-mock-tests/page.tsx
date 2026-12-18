import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DriveLoadingSkeleton } from "@/components/DriveSections";
import { MockTestClient } from "@/components/MockTestClient";
import { getQuestionBank } from "@/lib/sheet-quiz";

export const metadata: Metadata = {
  title: "AI Mock Tests",
  description:
    "Randomized cardiology multiple-choice mock tests with instant answer checking, explanations, and topic-wise score breakdowns.",
};

async function QuestionBankLoader() {
  const bank = await getQuestionBank();
  return <MockTestClient bank={bank} />;
}

export default function AiMockTestsPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "AI Mock Tests" }]} />

      <header className="mb-10 max-w-[720px]">
        <p className="overline-label text-primary">Practice &amp; revision</p>
        <h1 className="mt-3">AI Mock Tests</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Free, no sign-in required. Each attempt randomly draws 10, 12, or 15
          multiple-choice questions from the verified question bank, checks your
          answers immediately, and shows a topic-wise score breakdown with
          explanations.
        </p>
      </header>

      <Suspense
        fallback={
          <DriveLoadingSkeleton label="Loading question bank…" />
        }
      >
        <QuestionBankLoader />
      </Suspense>
    </div>
  );
}
