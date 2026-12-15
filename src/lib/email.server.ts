import "@tanstack/react-start/server-only";
import { SENDER_TYPES, type SenderType } from "./contact-schema";
import { site } from "@/data/site";

// Resend (resend.com): emails each contact message to the project inbox and
// adds each email-updates sign-up to Resend's contact list, from where
// Sophia sends updates with unsubscribe links. The database stays the
// record: both forms save there first, and this only runs after a save
// succeeds. If Resend is not configured or fails, the visitor still sees
// success and the entry is still in /admin; the failure is only logged.
//
// Environment (server only, set as secrets in Lovable Cloud and on any other
// host that serves the site):
//   RESEND_API_KEY      API key from Resend (starts "re_")
//   RESEND_FROM         optional; sender on the verified domain
//                       (default: DEFAULT_FROM below)
//   CONTACT_INBOX       optional; where contact messages go. One address or
//                       several separated by commas (default: site.contactEmail)
//   RESEND_SEGMENT_ID   optional; Resend segment for email-updates sign-ups

const API = "https://api.resend.com";
/** Sender used when RESEND_FROM is not set; the domain must be verified in Resend. */
export const DEFAULT_FROM = `${site.siteName} <noreply@civicpulse.org.uk>`;
const TIMEOUT_MS = 8_000;

function env(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim() ? value.trim() : undefined;
}

/** Contact-message recipients: CONTACT_INBOX as a comma-separated list. */
export function contactRecipients(): string[] {
  const list = (env("CONTACT_INBOX") ?? "")
    .split(/[,;\s]+/)
    .map((a) => a.trim())
    .filter((a) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a));
  const unique = [...new Set(list.map((a) => a.toLowerCase()))].slice(0, 10);
  return unique.length > 0 ? unique : [site.contactEmail];
}

type ResendReply = { ok: boolean; status: number; data: unknown };

/** One call to Resend. Null when there is no key or the request never landed. */
async function call(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
): Promise<ResendReply | null> {
  const key = env("RESEND_API_KEY");
  if (!key) return null;
  // Contact paths can hold an address: keep it out of the logs.
  const label = `${method} /${path.split(/[/?]/)[1]}`;
  try {
    const res = await fetch(`${API}${path}`, {
      method,
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: body === undefined ? null : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    // Never log the body we sent: it holds the visitor's details.
    if (!res.ok) console.error(`[civic-pulse] resend ${label} failed: ${res.status}`);
    return { ok: res.ok, status: res.status, data: await res.json().catch(() => null) };
  } catch (error) {
    console.error(`[civic-pulse] resend ${label} failed:`, (error as Error).name);
    return null;
  }
}

/** True when this site is connected to Resend. */
export const resendConfigured = () => env("RESEND_API_KEY") !== undefined;

export type ContactEmail = {
  name: string;
  organisation?: string | null;
  role?: string | null;
  email: string;
  senderType: SenderType;
  message: string;
};

/** Sends a saved contact message to the project inbox, as plain text. */
export async function emailContactMessage(m: ContactEmail): Promise<boolean> {
  const from = env("RESEND_FROM") ?? DEFAULT_FROM;
  const senderLabel = SENDER_TYPES.find((s) => s.value === m.senderType)?.label ?? m.senderType;
  const text = [
    `New message from the ${site.siteName} contact form.`,
    "",
    `Name: ${m.name}`,
    m.organisation ? `Organisation: ${m.organisation}` : null,
    m.role ? `Role: ${m.role}` : null,
    `Email: ${m.email}`,
    `Getting in touch as: ${senderLabel}`,
    "",
    m.message,
    "",
    "Reply to this email to answer them. The message is also saved in /admin → Inbox.",
  ]
    .filter((line) => line !== null)
    .join("\n");
  const reply = await call("POST", "/emails", {
    from,
    to: contactRecipients(),
    reply_to: m.email,
    // Line breaks in a name would otherwise end up in the subject header.
    subject: `Contact form: ${m.name.replace(/\s+/g, " ").slice(0, 80)}`,
    text,
  });
  return reply?.ok ?? false;
}

const contactPath = (email: string) => `/contacts/${encodeURIComponent(email)}`;

/**
 * Puts an email-updates sign-up on Resend's contact list (and segment, if
 * set). Someone who unsubscribed and has now signed up again is switched back
 * on, which creating the contact alone would not do.
 */
export async function addUpdatesContact(email: string): Promise<boolean> {
  if (!resendConfigured()) return false;
  const segment = env("RESEND_SEGMENT_ID");
  await call("POST", "/contacts", {
    email,
    unsubscribed: false,
    ...(segment ? { segments: [{ id: segment }] } : {}),
  });
  const reply = await call("PATCH", contactPath(email), { unsubscribed: false });
  return reply?.ok ?? false;
}

/** Deletes an address from Resend. An address Resend doesn't have counts as done. */
export async function removeUpdatesContact(email: string): Promise<boolean> {
  const reply = await call("DELETE", contactPath(email));
  return reply !== null && (reply.ok || reply.status === 404);
}

const CONTACT_PAGE = 100;
const CONTACT_MAX_PAGES = 100;

/**
 * Every contact in Resend: lower-case address → has it unsubscribed? Null if
 * any part of the list couldn't be read, so a half-read list is never used.
 */
export async function listUpdatesContacts(): Promise<Map<string, boolean> | null> {
  const contacts = new Map<string, boolean>();
  let after = "";
  for (let page = 0; page < CONTACT_MAX_PAGES; page++) {
    const reply = await call(
      "GET",
      `/contacts?limit=${CONTACT_PAGE}${after && `&after=${encodeURIComponent(after)}`}`,
    );
    const list = reply?.data as {
      data?: { id: string; email: string; unsubscribed: boolean }[];
      has_more?: boolean;
    } | null;
    if (!reply?.ok || !Array.isArray(list?.data)) return null;
    for (const c of list.data) contacts.set(c.email.toLowerCase(), c.unsubscribed === true);
    if (!list.has_more) return contacts;
    const last = list.data.at(-1);
    if (!last) return null;
    after = last.id;
  }
  return null;
}
