import type { Metadata } from "next";
import { Suspense } from "react";
import {
  DriveLoadingSkeleton,
  ExamPrepDriveSection,
} from "@/components/DriveSections";
import { ExamPrepView } from "@/components/ExamPrepView";

export const metadata: Metadata = {
  title: "Second Year Exam Preparation",
  description:
    "Live Google Drive archive of previous year questions (PYQs) and most repeated topics across all four Second Year Cardiac Care Technology subjects.",
};

export default function SecondYearExamPrepPage() {
  return (
    <ExamPrepView
      year="Second Year"
      title="Second Year Exam Preparation"
      description="Previous year questions (PYQs) and most repeated exam papers pulled live from Google Drive for Pathology & Microbiology, Introduction to Cardiac Care Technology, Medicine, and Pharmacology."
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
