"use client";

import { useEffect, useState } from "react";

/**
 * Registers `/sw.js` in production for offline study access (hospital wards,
 * low-signal commutes) and shows a subtle banner only when truly offline.
 */
export function ServiceWorkerRegister() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const syncStatus = () => setOffline(!window.navigator.onLine);
    syncStatus();
    window.addEventListener("online", syncStatus);
    window.addEventListener("offline", syncStatus);

    if (
      process.env.NODE_ENV === "production" &&
      "serviceWorker" in navigator
    ) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Non-fatal — app remains fully functional online.
      });
    }

    return () => {
      window.removeEventListener("online", syncStatus);
      window.removeEventListener("offline", syncStatus);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      className="no-print border-b border-warning/40 bg-warning-tint px-4 py-2 text-center text-xs font-semibold text-warning"
    >
      You are offline — showing cached study labs &amp; flashcards.
    </div>
  );
}
