export type DriveFileKind =
  | "pdf"
  | "slides"
  | "doc"
  | "sheet"
  | "image"
  | "video"
  | "other";

export type NoteType =
  | "lecture-presentations"
  | "handwritten-notes"
  | "typed-notes"
  | "pyqs"
  | "most-repeated"
  | "ecg-media"
  | "echo-media"
  | "other-notes";

export const NOTE_TYPE_LABELS: Record<NoteType, string> = {
  "lecture-presentations": "Lecture Presentations",
  "handwritten-notes": "Handwritten Notes",
  "typed-notes": "Typed Notes",
  pyqs: "PYQs & Old Papers",
  "most-repeated": "Most Repeated Questions",
  "ecg-media": "ECG Images",
  "echo-media": "Echo Loops & Images",
  "other-notes": "Study Resources",
};

export interface DriveFileItem {
  id: string;
  name: string;
  displayName: string;
  mimeType: string;
  kind: DriveFileKind;
  kindLabel: string;
  noteType: NoteType;
  noteTypeLabel: string;
  folderPath: string;
  sizeBytes: number | null;
  sizeLabel: string;
  modifiedTime: string;
  previewUrl: string;
  viewUrl: string;
  downloadUrl: string;
  thumbnailUrl: string;
}

export interface DriveFolderResult {
  configured: boolean;
  folderId: string;
  items: DriveFileItem[];
  categories: string[];
  noteTypeCounts: Partial<Record<NoteType, number>>;
  error: string | null;
  fetchedAt: string;
}
