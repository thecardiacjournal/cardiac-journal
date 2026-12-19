import { getEcgAnswers, getEchoAnswers } from "@/lib/case-answers";
import {
  matchCaseAnswer,
  toPublicCaseMeta,
  type PublicCaseMeta,
} from "@/lib/case-answer-types";
import { getDriveFolderContents } from "@/lib/drive";
import { DRIVE_ROOTS, EXAM_PREP_DRIVE_FOLDERS, getSubjectDriveFolderId } from "@/lib/drive-config";
import { getYouTubeVideos } from "@/lib/youtube";
import { DriveMediaGallery } from "./DriveMediaGallery";
import { DriveResourceExplorer } from "./DriveResourceExplorer";
import { YouTubeVideoGrid } from "./YouTubeVideoGrid";

export function DriveLoadingSkeleton({ label = "Loading study resources…" }: { label?: string }) {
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
      heading={`${subjectTitle} Resources`}
      emptyMessage="No study materials have been published for this subject yet. Please check back soon."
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
            emptyMessage={`No exam preparation papers published yet for ${entry.label}.`}
          />
        </div>
      ))}
    </div>
  );
}

function buildPublicMetaMap(
  items: { id: string; name: string; displayName: string }[],
  records: Awaited<ReturnType<typeof getEcgAnswers>>["records"],
  includeOptions: boolean
): Record<string, PublicCaseMeta> {
  const map: Record<string, PublicCaseMeta> = {};
  for (const item of items) {
    const matched = matchCaseAnswer(item, records);
    if (matched) {
      const meta = toPublicCaseMeta(item.id, matched);
      map[item.id] = includeOptions ? meta : { ...meta, options: [] };
    }
  }
  return map;
}

export async function EcgDriveSection({ standalone = false }: { standalone?: boolean }) {
  const [result, answers] = await Promise.all([
    getDriveFolderContents(DRIVE_ROOTS.ecgLibrary, { recursive: false }),
    getEcgAnswers(),
  ]);
  // Strip all answers/explanations and never include options for ECG Library.
  const caseMeta = buildPublicMetaMap(result.items, answers.records, false);

  return (
    <DriveMediaGallery
      result={result}
      title="ECG cases"
      description="Anonymized rhythm strips and diagnostic cases."
      emptyMessage="No ECG cases have been published yet. Please check back soon."
      standalone={standalone}
      hideHeader={standalone}
      mode="ecg"
      caseMeta={caseMeta}
    />
  );
}

export async function EchoDriveSection({ standalone = false }: { standalone?: boolean }) {
  const [result, answers] = await Promise.all([
    getDriveFolderContents(DRIVE_ROOTS.echoLibrary, { recursive: false }),
    getEchoAnswers(),
  ]);
  // Strip all answers/correctOptionIndex before sending to client — fetched only via POST /api/case-answer.
  const caseMeta = buildPublicMetaMap(result.items, answers.records, true);

  return (
    <DriveMediaGallery
      result={result}
      title="Echo images & cases"
      description="Anonymized transthoracic echocardiography still frames and study files."
      emptyMessage="No Echo images have been published yet. Please check back soon."
      standalone={standalone}
      hideHeader={standalone}
      mode="echo"
      caseMeta={caseMeta}
    />
  );
}

export async function YouTubeVideosSection({
  title,
  description,
  sectionFilter,
  emptyMessage,
  standalone = false,
  hideHeader = false,
}: {
  title: string;
  description: string;
  sectionFilter?: string;
  emptyMessage?: string;
  standalone?: boolean;
  hideHeader?: boolean;
}) {
  const result = await getYouTubeVideos({ sectionFilter });

  return (
    <YouTubeVideoGrid
      result={result}
      title={title}
      description={description}
      emptyMessage={emptyMessage}
      standalone={standalone}
      hideHeader={hideHeader}
    />
  );
}
