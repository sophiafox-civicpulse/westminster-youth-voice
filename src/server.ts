import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { site } from "./data/site";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// One public address for search engines. When siteUrl is a bare domain, its
// www. variant permanently redirects to it. siteUrl is on www.
// (www.civicpulse.org.uk), so this never fires there: the host sends the
// bare domain to www instead.
const canonicalHost = new URL(site.siteUrl).host;

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "connect-src 'self'",
  "font-src 'self' https://fonts.gstatic.com data:",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "img-src 'self' data: https:",
  "object-src 'none'",
  // TanStack Start currently emits a small inline hydration script. Keep this
  // narrowly scoped exception until the framework exposes a response nonce.
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "upgrade-insecure-requests",
].join("; ");

function withResponseHeaders(
  response: Response,
  request: Request,
  requestId: string,
  durationMs: number,
): Response {
  const headers = new Headers(response.headers);
  headers.set("content-security-policy", contentSecurityPolicy);
  headers.set("cross-origin-opener-policy", "same-origin");
  headers.set("permissions-policy", "camera=(), geolocation=(), microphone=(), payment=(), usb=()");
  headers.set("referrer-policy", "strict-origin-when-cross-origin");
  headers.set("strict-transport-security", "max-age=31536000; includeSubDomains");
  headers.set("x-content-type-options", "nosniff");
  headers.set("x-frame-options", "DENY");
  headers.set("x-request-id", requestId);
  headers.set("server-timing", `app;dur=${durationMs}`);

  const pathname = new URL(request.url).pathname;
  if (pathname === "/healthz" || pathname.startsWith("/admin")) {
    headers.set("cache-control", "no-store");
    headers.set("x-robots-tag", "noindex, nofollow, noarchive");
  } else if (response.status === 404) {
    // The 404 page's own robots meta can land outside <head> when the page
    // streams, so say it in a header too.
    headers.set("x-robots-tag", "noindex");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

// Whether each server setting is present on this host: true or false only,
// never a value. Lets the host's environment variables be checked after a
// deploy (Vercel and Lovable Cloud each need their own copies).
function configured(...names: string[]): boolean {
  return names.every((name) => Boolean(process.env[name]?.trim()));
}

function hasSecretKey(): boolean {
  return configured("SUPABASE_SECRET_KEY") || configured("SUPABASE_SERVICE_ROLE_KEY");
}

function healthResponse(): Response {
  return Response.json(
    {
      status: "ok",
      service: "civic-pulse-web",
      checkedAt: new Date().toISOString(),
      config: {
        database: configured("SUPABASE_URL") && hasSecretKey(),
        adminPasskey: configured("ADMIN_PASSKEY"),
        email: configured("RESEND_API_KEY"),
      },
    },
    { headers: { "cache-control": "no-store" } },
  );
}

function wwwRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  if (url.host !== `www.${canonicalHost}`) return null;
  url.host = canonicalHost;
  url.protocol = "https:";
  return Response.redirect(url.toString(), 301);
}

// Pages renamed in December 2026 (Civic Pulse repositioning). Old links keep
// working: each old path, with or without a trailing slash, moves
// permanently to its new one, query string kept.
const movedPaths: Record<string, string> = {
  "/survey": "/get-involved",
  "/findings": "/impact",
  // The old project brief. Point it at the new one-pager once Sophia supplies it.
  "/wcpi-brief.pdf": "/about",
};

function movedPathRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  const target = movedPaths[url.pathname.replace(/\/+$/, "") || "/"];
  if (!target) return null;
  url.pathname = target;
  return Response.redirect(url.toString(), 301);
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const startedAt = Date.now();
    const requestId = request.headers.get("cf-ray") ?? crypto.randomUUID();
    const finish = (response: Response) =>
      withResponseHeaders(response, request, requestId, Date.now() - startedAt);

    const url = new URL(request.url);
    const redirect = wwwRedirect(request);
    if (redirect) return finish(redirect);
    const moved = movedPathRedirect(request);
    if (moved) return finish(moved);
    if (url.pathname === "/healthz") return finish(healthResponse());

    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return finish(await normalizeCatastrophicSsrResponse(response));
    } catch (error) {
      console.error(
        "[civic-pulse] request failed",
        JSON.stringify({ requestId, method: request.method, pathname: url.pathname }),
        error,
      );
      return finish(
        new Response(renderErrorPage(), {
          status: 500,
          headers: { "content-type": "text/html; charset=utf-8" },
        }),
      );
    }
  },
};
