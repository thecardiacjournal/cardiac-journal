import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Callout } from "@/components/Callout";
import { EchoQuizView } from "@/components/EchoQuiz/EchoQuizView";
import { QuizSkeleton } from "@/components/EchoQuiz/QuizSkeleton";
import { getPublicEchoQuizzes } from "@/lib/echo-quiz-service";

export const metadata: Metadata = {
  title: "Echo Library",
  description:
    "Interactive echocardiography diagnosis cases with videos and images for cardiac care technology students.",
};

async function EchoQuizLoader() {
  const initialData = await getPublicEchoQuizzes();
  return <EchoQuizView initialData={initialData} />;
}

export default function EchoLibraryPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Echo Library" }]} />

      <header className="mb-8 max-w-[720px]">
        <p className="overline-label text-primary">Cardiac imaging</p>
        <h1 className="mt-3">Echo Library</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Study transthoracic echocardiography (echo) loops and still frames one
          case at a time. Form your own interpretation, then click{" "}
          <strong>Reveal Answer</strong> to check the diagnosis.
        </p>
      </header>

      <div className="mx-auto max-w-[860px]">
        <Suspense fallback={<QuizSkeleton />}>
          <EchoQuizLoader />
        </Suspense>
      </div>

      <Callout
        type="clinical-note"
        title="Educational notice"
        className="mx-auto mt-12 max-w-[860px]"
      >
        All imaging cases are anonymized and provided strictly for education
        and examination preparation.
      </Callout>
    </div>
  );
}
