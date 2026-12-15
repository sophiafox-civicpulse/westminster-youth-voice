import "@tanstack/react-start/server-only";
import { getRequestHeader, getRequestIP } from "@tanstack/react-start/server";
import { getServiceClient } from "./supabase.server";

// Small security helpers shared by the contact form and /admin. Nothing in
// here logs or returns a secret value.

const encoder = new TextEncoder();

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function sha256Hex(value: string): Promise<string> {
  return toHex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}

/**
 * Compares two strings in constant time with respect to their contents: both
 * are hashed to 32 bytes first, so neither the length nor the position of
 * the first difference leaks through timing.
 */
export async function constantTimeEqual(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b)),
  ]);
  const x = new Uint8Array(ha);
  const y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i]! ^ y[i]!;
  return diff === 0;
}

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// A per-deployment key for signing form tokens and salting IP hashes. It is
// derived from a server secret so it never needs its own setting; without one
// (local development) a random per-process key is used.
let signingKey: Promise<CryptoKey> | undefined;
// Created on first use, never while the module loads: Cloudflare Workers
// refuse random values in global scope, and that broke every server function.
let fallbackSecret: string | undefined;

function secretMaterial(): string {
  return (
    process.env["SUPABASE_SECRET_KEY"] ||
    process.env["SUPABASE_SERVICE_ROLE_KEY"] ||
    process.env["ADMIN_PASSKEY"] ||
    (fallbackSecret ??= crypto.randomUUID())
  ).trim();
}

function getSigningKey(): Promise<CryptoKey> {
  signingKey ??= crypto.subtle.importKey(
    "raw",
    encoder.encode(`civic-pulse-signing:${secretMaterial()}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return signingKey;
}

export async function hmacHex(value: string): Promise<string> {
  return toHex(await crypto.subtle.sign("HMAC", await getSigningKey(), encoder.encode(value)));
}

/**
 * A signed timestamp issued when a public form appears. The submission must
 * carry it back, so the server can refuse forged or instant (bot) posts
 * without storing anything. `form` keeps one form's tokens out of another.
 */
export async function issueFormToken(form: string): Promise<string> {
  const issued = Date.now().toString();
  return `${issued}.${await hmacHex(`${form}:${issued}`)}`;
}

/** How long ago the token was issued, or null if it isn't one of this form's. */
export async function formTokenAge(form: string, token: unknown): Promise<number | null> {
  if (typeof token !== "string") return null;
  const [issued, signature] = token.split(".");
  if (!issued || !signature || !/^\d{10,16}$/.test(issued)) return null;
  const expected = await hmacHex(`${form}:${issued}`);
  if (!(await constantTimeEqual(signature, expected))) return null;
  return Date.now() - Number(issued);
}

/**
 * The client's IP address, read only from a header the host itself sets. A
 * header a visitor can send (the first X-Forwarded-For hop, or
 * cf-connecting-ip when not behind Cloudflare) would let every request pose
 * as a new client and skip the rate limits.
 */
export function clientIp(): string {
  // Vercel overwrites these with the real client IP.
  if (process.env["VERCEL"]) {
    return getRequestHeader("x-vercel-forwarded-for") || getRequestHeader("x-real-ip") || "unknown";
  }
  // Cloudflare (Lovable's host) overwrites cf-connecting-ip; elsewhere, such
  // as local development, the socket address is used.
  return getRequestHeader("cf-connecting-ip") || getRequestIP() || "unknown";
}

/** A salted hash of the client IP for one purpose. The raw IP is never stored. */
export async function clientKey(bucket: string): Promise<string> {
  return hmacHex(`${bucket}:${clientIp()}`);
}

/**
 * Accept only same-origin requests: the Origin (or Referer) header must name
 * the host that received the request.
 */
export function isSameOrigin(): boolean {
  const host = getRequestHeader("x-forwarded-host") || getRequestHeader("host");
  const origin = getRequestHeader("origin") || getRequestHeader("referer");
  if (!host || !origin) return false;
  try {
    return new URL(origin).host === host.split(",")[0]!.trim();
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Rate limiting. Counts live in the rate_limits table so they hold across
// server instances; if the database is unavailable, an in-memory fallback
// still limits each instance.
// ---------------------------------------------------------------------------

export type RateBucket = "contact" | "admin-fail" | "newsletter";

const memory = new Map<string, number[]>();

function memoryCount(bucket: RateBucket, key: string, windowMs: number): number {
  const now = Date.now();
  const hits = (memory.get(`${bucket}:${key}`) ?? []).filter((t) => now - t < windowMs);
  memory.set(`${bucket}:${key}`, hits);
  return hits.length;
}

export async function countHits(
  bucket: RateBucket,
  key: string,
  windowMs: number,
): Promise<number> {
  const db = getServiceClient();
  if (db) {
    const since = new Date(Date.now() - windowMs).toISOString();
    const { count, error } = await db
      .from("rate_limits")
      .select("id", { count: "exact", head: true })
      .eq("bucket", bucket)
      .eq("key_hash", key)
      .gte("created_at", since);
    if (!error && typeof count === "number")
      return Math.max(count, memoryCount(bucket, key, windowMs));
  }
  return memoryCount(bucket, key, windowMs);
}

export async function recordHit(bucket: RateBucket, key: string): Promise<void> {
  const list = memory.get(`${bucket}:${key}`) ?? [];
  list.push(Date.now());
  memory.set(`${bucket}:${key}`, list);
  const db = getServiceClient();
  if (db) await db.from("rate_limits").insert({ bucket, key_hash: key });
}
