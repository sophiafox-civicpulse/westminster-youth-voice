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
//   RESEND_FROM         sender on the verified domain,
//                       e.g. "Civic Pulse <website@civicpulse.org.uk>"
//   CONTACT_INBOX       optional; where contact messages go
//                       (default: site.contactEmail)
//   RESEND_SEGMENT_ID   optional; Resend segment for email-updates sign-ups

const API = "https://api.resend.com";
const TIMEOUT_MS = 8_000;

function env(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim() ? value.trim() : undefined;
}

async function resend(path: string, body: unknown): Promise<boolean> {
  const key = env("RESEND_API_KEY");
  if (!key) return false;
  try {
    const res = await fetch(`${API}${path}`, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      // Never log the body we sent: it holds the visitor's details.
      console.error(`[civic-pulse] resend ${path} failed: ${res.status}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error(`[civic-pulse] resend ${path} failed:`, (error as Error).name);
    return false;
  }
}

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
  const from = env("RESEND_FROM");
  if (!from) return false;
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
  return resend("/emails", {
    from,
    to: env("CONTACT_INBOX") ?? site.contactEmail,
    reply_to: m.email,
    // Line breaks in a name would otherwise end up in the subject header.
    subject: `Contact form: ${m.name.replace(/\s+/g, " ").slice(0, 80)}`,
    text,
  });
}

/** Adds an email-updates sign-up to Resend's contacts (and segment, if set). */
export async function addUpdatesContact(email: string): Promise<boolean> {
  const segment = env("RESEND_SEGMENT_ID");
  return resend("/contacts", {
    email,
    unsubscribed: false,
    ...(segment ? { segments: [{ id: segment }] } : {}),
  });
}
