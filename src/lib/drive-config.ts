/**
 * Verified public ("Anyone with the link can view") Google Drive folder IDs
 * mapped from the owner's Drive structure (thecardiacjournal@gmail.com).
 *
 * All folder reads happen dynamically on the server via Google Drive API v3,
 * so any new file or subfolder uploaded into these folders appears on the
 * website automatically without editing code or redeploying.
 *
 * NOTE: Private admin folders are intentionally excluded here.
 */

export const DRIVE_ROOTS = {
  studentLibrary: "1YiwwMofli0iRX9TvKKCNmieGx34jhxjQ",
  ecgLibrary: "1EYe7iLoswmjnWf1fVgMU6gL9DVabvorc",
  echoLibrary: "1KSmBHKxJ2FNH16H_rWzY5dt4Z2e1CHB1",
} as const;

/**
 * Verified public Google Spreadsheet IDs (thecardiacjournal@gmail.com)
 * read dynamically via Google Sheets API v4 using `spsheet` / `GOOGLE_SHEETS_API_KEY`.
 */
export const CASE_SPREADSHEET_IDS = {
  ecgManager: "16I063Qh_YSVEwl0R_yaIMdqj6k4qDUNx9fA6LwhdUS8",
  echoCaseDatabase: "1kyrXxOOVl5_jk06mHIgeiYL613NP6AyYtny3MqbCE3Y",
  echoLibrarySheet: "1zn3n8BiFGxRpTgGbBQQ1dLJLBvPc5Tvwqz8W1gT6sQ8",
} as const;

export const SUBJECT_DRIVE_FOLDERS: Record<string, string> = {
  // Second Year CCT
  "second-year/applied-pathology-and-microbiology":
    "1oomMbFJf44adeZjq0V8zr3fFUgM2kQba",
  "second-year/introduction-to-cardiac-care-technology":
    "1TMpvhYwDRc7NzEkyaFIFu07_GFofI3xx",
  "second-year/medicine-relevant-to-cardiac-care-technology":
    "1VrTwlvKXlQ3UWg1cOHY9AxBHl329BbPa",
  "second-year/pharmacology": "1lHVo-u7Lv_TSTDPjh5kIkZHJaayBgOH1",

  // Third Year CCT
  "third-year/advance": "1syznvN9qByGt8KfMxtXq2Y9YAh1Fxrau",
  "third-year/applied": "1j6DJ4UnVnyjwLwCe0niSBTko5DzNDzkC",
  "third-year/clinical": "1BMD7HI01kng1WInlHrtwkbXOo4qUn46f",
};

export const EXAM_PREP_DRIVE_FOLDERS: Record<
  "second-year" | "third-year",
  { label: string; slug: string; folderId: string }[]
> = {
  "second-year": [
    {
      label: "Applied Pathology & Applied Microbiology",
      slug: "applied-pathology-and-microbiology",
      folderId: "1tY13Icede7VAgh4H3rkZzF9-yxyCbnfD",
    },
    {
      label: "Introduction to Cardiac Care Technology",
      slug: "introduction-to-cardiac-care-technology",
      folderId: "1V8BIw-ccG4lPgU3JGdRxSRLL95VYgBvM",
    },
    {
      label: "Medicine Relevant to Cardiac Care Technology",
      slug: "medicine-relevant-to-cardiac-care-technology",
      folderId: "1bNHlnDRRVu_0rcsDR7PrERPIzfVd4oae",
    },
    {
      label: "Pharmacology",
      slug: "pharmacology",
      folderId: "1SqmFvK-BfpNBxB3pMN4BTFtXRPoKO58_",
    },
  ],
  "third-year": [
    {
      label: "Advance",
      slug: "advance",
      folderId: "13YGwLvwbYjP4xB8uJt73mK7d61_y5weV",
    },
    {
      label: "Applied",
      slug: "applied",
      folderId: "1hoUM0Yu5Nhf5gi5AjV_uQj-lmrCs0NB2",
    },
    {
      label: "Clinical",
      slug: "clinical",
      folderId: "18xSiIxhTeBWm5KdEjgTRksSK9DG4Lz5w",
    },
  ],
};

export function getSubjectDriveFolderId(
  yearSlug: string,
  subjectSlug: string
): string | null {
  return SUBJECT_DRIVE_FOLDERS[`${yearSlug}/${subjectSlug}`] ?? null;
}
