import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ALLOWED_METHODS = new Set(["GET", "POST", "HEAD", "OPTIONS"]);
const MAX_API_BODY_BYTES = 65_536; // 64 KB hard ceiling across all API routes

function getExpectedHost(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host")?.trim() ||
    request.nextUrl.host
  ).toLowerCase();
}

/**
 * Next.js 16 Edge Shield — strictly scoped to `/api/:path*` so all static
 * pages and assets continue serving straight off Vercel's Edge CDN with zero
 * extra function invocations.
 *
 * Blocks bad HTTP methods, oversized payloads, cross-site CSRF POST floods,
 * and non-JSON POST spam BEFORE route handlers or body parsers spin up.
 */
export function proxy(request: NextRequest) {
  const { method, nextUrl } = request;

  if (!ALLOWED_METHODS.has(method)) {
    return NextResponse.json(
      { error: "Method not allowed." },
      { status: 405, headers: { Allow: "GET, POST, HEAD, OPTIONS" } }
    );
  }

  if (method === "OPTIONS") {
    return new NextResponse(null, { status: 204 });
  }

  if (method === "POST") {
    // 1. Fast-reject oversized bodies before buffering.
    const cl = request.headers.get("content-length");
    if (cl) {
      const size = Number(cl);
      if (Number.isFinite(size) && size > MAX_API_BODY_BYTES) {
        return NextResponse.json(
          { error: "Request payload is too large." },
          { status: 413 }
        );
      }
    }

    const isSyncWebhook = nextUrl.pathname === "/api/drive/sync";

    // 2. Block cross-site browser CSRF POST floods (server-to-server tools omit Origin).
    const origin = request.headers.get("origin");
    if (origin && !isSyncWebhook) {
      try {
        const originHost = new URL(origin).host.toLowerCase();
        const expectedHost = getExpectedHost(request);
        if (originHost !== expectedHost) {
          return NextResponse.json(
            { error: "Cross-origin request denied." },
            { status: 403 }
          );
        }
      } catch {
        return NextResponse.json(
          { error: "Invalid Origin header." },
          { status: 403 }
        );
      }
    }

    // 3. Require application/json on interactive POST endpoints to stop form/blob spam.
    if (!isSyncWebhook) {
      const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
      if (!contentType.includes("application/json")) {
        return NextResponse.json(
          { error: "Expected application/json content type." },
          { status: 415 }
        );
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
