import "@tanstack/react-start/server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Server-only database access. These clients are created inside server
// functions and never reach the browser bundle.
//
// Environment (set on each host: Vercel and Lovable secrets):
//   SUPABASE_URL                 project URL
//   SUPABASE_SECRET_KEY          secret key (sb_secret_...): bypasses RLS,
//                                server only (SUPABASE_SERVICE_ROLE_KEY, the
//                                older name, is accepted as a fallback)
//   SUPABASE_PUBLISHABLE_KEY     public (anon) key: RLS applies
//                                (SUPABASE_ANON_KEY is accepted as a fallback name)

const options = { auth: { persistSession: false, autoRefreshToken: false } } as const;

let service: SupabaseClient | null | undefined;
let publicClient: SupabaseClient | null | undefined;
let warned = false;

function env(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim() ? value.trim() : undefined;
}

function warnOnce() {
  if (warned) return;
  warned = true;
  console.warn(
    "[civic-pulse] Database is not configured (SUPABASE_URL / keys missing). Contact form, admin, partners and latest update are unavailable.",
  );
}

/** Service-role client. Use only for writes and admin reads. */
export function getServiceClient(): SupabaseClient | null {
  if (service !== undefined) return service;
  const url = env("SUPABASE_URL");
  const key = env("SUPABASE_SECRET_KEY") ?? env("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) {
    warnOnce();
    service = null;
    return null;
  }
  service = createClient(url, key, options);
  return service;
}

/** Public (anon) client for published content, so RLS decides what is visible. */
export function getPublicClient(): SupabaseClient | null {
  if (publicClient !== undefined) return publicClient;
  const url = env("SUPABASE_URL");
  const key = env("SUPABASE_PUBLISHABLE_KEY") ?? env("SUPABASE_ANON_KEY");
  if (!url || !key) {
    publicClient = null;
    return null;
  }
  publicClient = createClient(url, key, options);
  return publicClient;
}

export const LOGO_BUCKET = "partner-logos";

/** Public URL for a stored logo. */
export function logoUrl(path: string | null): string | null {
  if (!path) return null;
  const url = env("SUPABASE_URL");
  if (!url) return null;
  return `${url.replace(/\/$/, "")}/storage/v1/object/public/${LOGO_BUCKET}/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}
