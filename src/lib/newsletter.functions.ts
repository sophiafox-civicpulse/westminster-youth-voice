import { createServerFn } from "@tanstack/react-start";
import { setResponseStatus } from "@tanstack/react-start/server";
import { fieldErrors } from "./contact-schema";
import { newsletterSchema, type NewsletterField, type NewsletterResult } from "./newsletter-schema";
import {
  clientKey,
  countHits,
  formTokenAge,
  isSameOrigin,
  issueFormToken,
  recordHit,
} from "./security.server";
import { addUpdatesContact } from "./email.server";
import { getServiceClient } from "./supabase.server";

// The "Get updates from Civic Pulse" sign-up at the foot of every page. The same
// protections as the contact form: same-origin only, a honeypot, a signed
// timestamp, a limit per connection, and the table's own hourly brake (see
// supabase/migrations/20261020120000_newsletter_subscribers.sql).

const FORM = "newsletter-form";
/** One field to fill, so a shorter minimum than the contact form's. */
export const NEWSLETTER_MIN_FILL_MS = 2_000;
const MAX_TOKEN_AGE_MS = 24 * 60 * 60 * 1000;
// Room for several colleagues signing up from one school's connection.
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60 * 60 * 1000;

/** Issued when the form comes into view; the sign-up must carry it back. */
export const getNewsletterFormToken = createServerFn({ method: "POST" }).handler(async () => ({
  token: await issueFormToken(FORM),
}));

function fail(status: number, result: Exclude<NewsletterResult, { ok: true }>): NewsletterResult {
  setResponseStatus(status);
  return result;
}

export const subscribeToUpdates = createServerFn({ method: "POST" })
  .validator(
    (data: unknown) =>
      (data && typeof data === "object" ? data : {}) as { website?: unknown; token?: unknown },
  )
  .handler(async ({ data }): Promise<NewsletterResult> => {
    if (!isSameOrigin()) return fail(403, { ok: false, code: "rejected" });

    // Honeypot: a hidden field people never see or fill.
    if (typeof data.website === "string" && data.website.trim() !== "") {
      return fail(400, { ok: false, code: "rejected" });
    }

    const age = await formTokenAge(FORM, data.token);
    if (age === null || age > MAX_TOKEN_AGE_MS) return fail(400, { ok: false, code: "rejected" });
    if (age < NEWSLETTER_MIN_FILL_MS) return fail(400, { ok: false, code: "too-fast" });

    const parsed = newsletterSchema.safeParse(data);
    if (!parsed.success) {
      return fail(400, {
        ok: false,
        code: "invalid",
        fieldErrors: fieldErrors<NewsletterField>(parsed.error),
      });
    }

    const key = await clientKey("newsletter");
    if ((await countHits("newsletter", key, RATE_WINDOW_MS)) >= RATE_LIMIT) {
      return fail(429, { ok: false, code: "rate-limited" });
    }

    const db = getServiceClient();
    if (!db) return fail(503, { ok: false, code: "unavailable" });

    const { error } = await db
      .from("newsletter_subscribers")
      .insert({ email: parsed.data.email, confirmed_adult: true });
    // 23505: the address is already on the list. The answer is the same as for
    // a new sign-up, so the form never reveals who has subscribed.
    if (error && error.code !== "23505") {
      if (error.message?.includes("newsletter_rate_limited")) {
        return fail(429, { ok: false, code: "rate-limited" });
      }
      console.error("[civic-pulse] newsletter insert failed:", error.code, error.message);
      return fail(500, { ok: false, code: "error" });
    }
    await recordHit("newsletter", key);
    // Repeats go to Resend too: they may have unsubscribed there since, and a
    // repeat then takes as long as a new sign-up. Logged if it fails.
    await addUpdatesContact(parsed.data.email);
    return { ok: true };
  });
