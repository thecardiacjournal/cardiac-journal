export type EchoMediaType = "video" | "image";

export type EchoAspectRatio = "16:9" | "9:16";

/**
 * Full server-side Echo Quiz record loaded from Google Sheets (`Echo_Library` / `Sheet1`).
 * Never serialize `answer` into initial HTML or public list responses.
 */
export interface EchoQuizRecord {
  quizId: string;
  caseNumber: string;
  mediaType: EchoMediaType;
  mediaId: string;
  question: string;
  answer: string;
  status: string;
  aspectRatio: EchoAspectRatio;
  embedUrl: string | null;
  imageUrl: string | null;
  fallbackImageUrl: string | null;
}

/**
 * Answer-free public quiz record sent to the browser.
 * Answers are fetched strictly on demand via POST /api/echo-quiz/answer.
 */
export interface PublicEchoQuiz {
  quizId: string;
  caseNumber: string;
  mediaType: EchoMediaType;
  mediaId: string;
  question: string;
  aspectRatio: EchoAspectRatio;
  embedUrl: string | null;
  imageUrl: string | null;
  fallbackImageUrl: string | null;
}

export interface EchoQuizListResult {
  configured: boolean;
  items: PublicEchoQuiz[];
  totalPublished: number;
  error: string | null;
  fetchedAt: string;
}

export interface EchoQuizAnswerResponse {
  found: boolean;
  quizId: string;
  answer: string;
}
