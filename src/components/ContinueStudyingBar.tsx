"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/Badge";
import { ArrowRightIcon } from "@/components/Icons";
import {
  readStudySession,
  subscribeStudySession,
  type StudySession,
} from "@/lib/study-session";

/**
 * Displays a calm "Welcome back / Continue studying" bar ONLY for returning
 * students with an active local browser session (zero login, zero server load).
 */
export function ContinueStudyingBar() {
  const [session, setSession] = useState<StudySession | null>(null);

  useEffect(() => {
    const sync = () => setSession(readStudySession());
    const id = window.requestAnimationFrame(sync);
    const unsub = subscribeStudySession(sync);
    return () => {
      window.cancelAnimationFrame(id);
      unsub();
    };
  }, []);

  if (!session || (!session.lastPath && !session.displayName)) return null;

  return (
    <div className="border-b border-border bg-primary-tint/50">
      <div className="page-container flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="brand" uppercase>
            {session.streak}d streak
          </Badge>
          <span className="font-semibold text-text-primary">
            Welcome back{session.displayName ? `, ${session.displayName}` : ""}
            {session.studyYear ? ` (${session.studyYear})` : ""}
          </span>
          {session.lastPath && session.lastTitle && (
            <span className="text-text-secondary">
              · Last visited:{" "}
              <Link
                href={session.lastPath}
                className="prose-link font-semibold"
              >
                {session.lastTitle}
              </Link>
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {session.lastPath && (
            <Link
              href={session.lastPath}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary no-underline hover:underline"
            >
              <span>Continue</span>
              <ArrowRightIcon width={13} height={13} />
            </Link>
          )}
          <Link
            href="/dashboard"
            className="text-xs font-semibold text-text-secondary underline underline-offset-4 hover:text-primary"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
