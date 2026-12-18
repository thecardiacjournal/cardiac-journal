import type { Metadata } from "next";
import { YearLibraryView } from "@/components/YearLibraryView";

export const metadata: Metadata = {
  title: "Third Year — Cardiology Notes",
  description:
    "Third Year Cardiac Care Technology notes covering Advance, Applied, and Clinical cardiology subjects.",
};

export default function ThirdYearNotesPage() {
  return (
    <YearLibraryView
      year="Third Year"
      yearSlug="third-year"
      description="Senior Third Year subjects integrating cardiac catheterization hemodynamics, applied diagnostic physics, echocardiography severity grading, and clinical care."
      examPrepHref="/cardiology-notes/third-year-exam-preparation"
      examPrepLabel="Third Year Exam Preparation"
    />
  );
}
