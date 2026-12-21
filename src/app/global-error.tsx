"use client";

import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          backgroundColor: "#f2f2f2",
          color: "#1c1c1c",
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
        }}
      >
        <main
          style={{
            maxWidth: "560px",
            width: "100%",
            backgroundColor: "#ffffff",
            border: "1px solid #d4d4d4",
            borderTop: "4px solid #a30f2d",
            padding: "32px",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "12px",
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#a30f2d",
            }}
          >
            Recovery mode
          </p>
          <h1 style={{ margin: "8px 0 12px", fontSize: "26px" }}>
            Unable to load The Cardiac Journal
          </h1>
          <p style={{ margin: 0, lineHeight: 1.6, color: "#4a4a4a" }}>
            A temporary error interrupted rendering. Click below to retry
            loading the application.
          </p>
          {error.digest && (
            <p
              style={{
                margin: "12px 0 0",
                fontSize: "12px",
                fontFamily: "monospace",
                color: "#4a4a4a",
              }}
            >
              Reference ID: {error.digest}
            </p>
          )}
          <div style={{ marginTop: "24px", display: "flex", gap: "12px" }}>
            <button
              type="button"
              onClick={reset}
              style={{
                minHeight: "44px",
                padding: "10px 20px",
                backgroundColor: "#a30f2d",
                color: "#ffffff",
                border: "2px solid #a30f2d",
                fontSize: "15px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Reload page
            </button>
            <Link
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: "44px",
                padding: "10px 20px",
                backgroundColor: "transparent",
                border: "2px solid #a30f2d",
                color: "#a30f2d",
                textDecoration: "none",
                fontSize: "15px",
                fontWeight: 600,
                boxSizing: "border-box",
              }}
            >
              Go Home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
