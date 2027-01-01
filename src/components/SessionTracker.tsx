"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import {
  getTodayKey,
  labelForPath,
  readStudySession,
  writeStudySession,
} from "@/lib/study-session";

/**
 * Silent zero-login anonymous session tracker.
 * Remembers the student's daily streak, visit count, and recently studied labs
 * strictly in their own browser's localStorage — zero cookies, zero DB, zero API calls.
 */
export function SessionTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const prev = readStudySession();
    const today = getTodayKey();
    let streak = prev.streak;

    if (prev.lastActiveDate !== today) {
      const diffDays = Math.round(
        (Date.parse(today) - Date.parse(prev.lastActiveDate)) / 86_400_000
      );
      streak = diffDays === 1 ? streak + 1 : 1;
    }

    const label = labelForPath(pathname);
    const shouldRecord =
      Boolean(label) &&
      pathname !== "/" &&
      pathname !== "/home" &&
      pathname !== "/dashboard";

    const nextRecent = shouldRecord
      ? [
          { href: pathname, label, visitedAt: Date.now() },
          ...prev.recent.filter((r) => r.href !== pathname),
        ].slice(0, 6)
      : prev.recent;

    writeStudySession({
      ...prev,
      streak,
      lastActiveDate: today,
      visitCount: prev.lastActiveDate !== today ? prev.visitCount + 1 : prev.visitCount,
      lastPath: shouldRecord ? pathname : prev.lastPath,
      lastTitle: shouldRecord ? label : prev.lastTitle,
      lastVisitedAt: shouldRecord ? Date.now() : prev.lastVisitedAt,
      recent: nextRecent,
    });
  }, [pathname]);

  return null;
}
