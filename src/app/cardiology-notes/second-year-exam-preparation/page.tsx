import type { Metadata } from "next";
import { Suspense } from "react";
import {
  DriveLoadingSkeleton,
  ExamPrepDriveSection,
} from "@/components/DriveSections";
import { ExamPrepView } from "@/components/ExamPrepView";
import { SECOND_YEAR_EXAM_PREP } from "@/content/notes";

export const metadata: Metadata = {
  title: "Second Year Exam Preparation",
  description:
    "Previous year questions (PYQs) and most repeated topics across all four Second Year Cardiac Care Technology subjects.",
};

export default function SecondYearExamPrepPage() {
  return (
    <ExamPrepView
      year="Second Year"
      title="Second Year Exam Preparation"
      description="Subject-wise previous year questions (PYQs) and most repeated exam prompts covering Pathology & Microbiology, Introduction to Cardiac Care Technology, Medicine, and Pharmacology."
      topics={SECOND_YEAR_EXAM_PREP}
      notesHref="/cardiology-notes/second-year"
      siblingHref="/cardiology-notes/third-year-exam-preparation"
      siblingLabel="Third Year Exam Preparation"
      driveSection={
        <Suspense
          fallback={
            <DriveLoadingSkeleton label="Loading Second Year exam papers from Google Drive…" />
          }
        >
          <ExamPrepDriveSection yearSlug="second-year" />
        </Suspense>
      }
    />
  );
}
