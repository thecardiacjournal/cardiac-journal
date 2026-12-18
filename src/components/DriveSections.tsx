import { getDriveFolderContents } from "@/lib/drive";
import { DRIVE_ROOTS, EXAM_PREP_DRIVE_FOLDERS, getSubjectDriveFolderId } from "@/lib/drive-config";
import { getYouTubeVideos } from "@/lib/youtube";
import { DriveMediaGallery } from "./DriveMediaGallery";
import { DriveResourceExplorer } from "./DriveResourceExplorer";
import { YouTubeVideoGrid } from "./YouTubeVideoGrid";

export function DriveLoadingSkeleton({ label = "Loading Google Drive files…" }: { label?: string }) {
  return (
    <div className="border border-border bg-background p-6 text-sm text-text-secondary">
      {label}
    </div>
  );
}

export async function SubjectDriveSection({
  yearSlug,
  subjectSlug,
  subjectTitle,
}: {
  yearSlug: string;
  subjectSlug: string;
  subjectTitle: string;
}) {
  const folderId = getSubjectDriveFolderId(yearSlug, subjectSlug);
  if (!folderId) return null;

  const result = await getDriveFolderContents(folderId, {
    recursive: true,
    maxDepth: 2,
  });

  return (
    <DriveResourceExplorer
      result={result}
      heading={`${subjectTitle} — Drive Library`}
      emptyMessage="No files uploaded yet in this subject folder. Add PDFs, PPTX slides, handwritten notes, or typed notes in Google Drive and they will appear here automatically."
    />
  );
}

export async function ExamPrepDriveSection({
  yearSlug,
}: {
  yearSlug: "second-year" | "third-year";
}) {
  const folders = EXAM_PREP_DRIVE_FOLDERS[yearSlug];
  const results = await Promise.all(
    folders.map(async (folder) => ({
      ...folder,
      result: await getDriveFolderContents(folder.folderId, {
        recursive: true,
        maxDepth: 2,
      }),
    }))
  );

  return (
    <div className="space-y-8">
      {results.map((entry) => (
        <div
          key={entry.folderId}
          className="border border-border bg-surface p-5 md:p-6"
        >
          <DriveResourceExplorer
            result={entry.result}
            heading={entry.label}
            emptyMessage={`No exam preparation files uploaded yet for ${entry.label}.`}
          />
        </div>
      ))}
    </div>
  );
}

export async function EcgDriveSection({ standalone = false }: { standalone?: boolean }) {
  const result = await getDriveFolderContents(DRIVE_ROOTS.ecgLibrary, {
    recursive: false,
  });

  return (
    <DriveMediaGallery
      result={result}
      title="ECG Library"
      description="Live electrocardiogram (ECG) cases pulled directly from your Google Drive ECG Library folder. Any new image you upload appears here automatically."
      emptyMessage="No ECG files uploaded yet in the ECG Library Drive folder."
      standalone={standalone}
    />
  );
}

export async function EchoDriveSection({ standalone = false }: { standalone?: boolean }) {
  const result = await getDriveFolderContents(DRIVE_ROOTS.echoLibrary, {
    recursive: false,
  });

  return (
    <DriveMediaGallery
      result={result}
      title="Echo images & Drive files"
      description="Live echocardiography images and files pulled directly from your Google Drive Echo Library folder. Click any item to inspect."
      emptyMessage="No Echo files uploaded yet in the Echo Library Drive folder."
      standalone={standalone}
    />
  );
}

export async function YouTubeVideosSection({
  title,
  description,
  sectionFilter,
  emptyMessage,
  standalone = false,
}: {
  title: string;
  description: string;
  sectionFilter?: string;
  emptyMessage?: string;
  standalone?: boolean;
}) {
  const result = await getYouTubeVideos({ sectionFilter });

  return (
    <YouTubeVideoGrid
      result={result}
      title={title}
      description={description}
      emptyMessage={emptyMessage}
      standalone={standalone}
    />
  );
}
