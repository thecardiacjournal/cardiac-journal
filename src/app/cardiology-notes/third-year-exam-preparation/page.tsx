import type { Metadata } from "next";
import { Suspense } from "react";
import {
  DriveLoadingSkeleton,
  ExamPrepDriveSection,
} from "@/components/DriveSections";
import { ExamPrepView } from "@/components/ExamPrepView";

export const metadata: Metadata = {
  title: "Third Year Exam Preparation",
  description:
    "Live Google Drive archive of previous year questions (PYQs) and most repeated topics for Third Year Advance, Applied, and Clinical Cardiac Care Technology papers.",
};

export default function ThirdYearExamPrepPage() {
  return (
    <ExamPrepView
      year="Third Year"
      title="Third Year Exam Preparation"
      description="Previous year questions (PYQs) and most repeated exam papers pulled live from Google Drive for Advance, Applied, and Clinical Cardiology."
      notesHref="/cardiology-notes/third-year"
      siblingHref="/cardiology-notes/second-year-exam-preparation"
      siblingLabel="Second Year Exam Preparation"
      driveSection={
        <Suspense
          fallback={
            <DriveLoadingSkeleton label="Loading Third Year exam papers from Google Drive…" />
          }
        >
          <ExamPrepDriveSection yearSlug="third-year" />
        </Suspense>
      }
    />
  );
}
