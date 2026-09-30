import { createServerFn } from "@tanstack/react-start";
import { setResponseStatus } from "@tanstack/react-start/server";
import { contactSchema, fieldErrors, type ContactResult } from "./contact-schema";
import {
  clientKey,
  constantTimeEqual,
  countHits,
  hmacHex,
  isSameOrigin,
  recordHit,
} from "./security.server";
import { getServiceClient } from "./supabase.server";

/** A submission faster than this after the form loaded is treated as a bot. */
export const MIN_FILL_MS = 3_000;
const MAX_TOKEN_AGE_MS = 24 * 60 * 60 * 1000;
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60 * 60 * 1000;

/**
 * Issues a signed timestamp when the form appears. The submission must carry
 * it back, at least three seconds later.
 */
export const getContactFormToken = createServerFn({ method: "POST" }).handler(async () => {
  const issued = Date.now().toString();
  return { token: `${issued}.${await hmacHex(`contact-form:${issued}`)}` };
});

async function tokenAge(token: unknown): Promise<number | null> {
  if (typeof token !== "string") return null;
  const [issued, signature] = token.split(".");
  if (!issued || !signature || !/^\d{10,16}$/.test(issued)) return null;
  const expected = await hmacHex(`contact-form:${issued}`);
  if (!(await constantTimeEqual(signature, expected))) return null;
  return Date.now() - Number(issued);
}

function fail(status: number, result: Exclude<ContactResult, { ok: true }>): ContactResult {
  setResponseStatus(status);
  return result;
}

export const submitContactMessage = createServerFn({ method: "POST" })
  .validator(
    (data: unknown) =>
      (data && typeof data === "object" ? data : {}) as { website?: unknown; token?: unknown },
  )
  .handler(async ({ data }): Promise<ContactResult> => {
    if (!isSameOrigin()) return fail(403, { ok: false, code: "rejected" });

    // Honeypot: a hidden field people never see or fill.
    if (typeof data.website === "string" && data.website.trim() !== "") {
      return fail(400, { ok: false, code: "rejected" });
    }

    const age = await tokenAge(data.token);
    if (age === null || age > MAX_TOKEN_AGE_MS) return fail(400, { ok: false, code: "rejected" });
    if (age < MIN_FILL_MS) return fail(400, { ok: false, code: "too-fast" });

    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      return fail(400, { ok: false, code: "invalid", fieldErrors: fieldErrors(parsed.error) });
    }

    const key = await clientKey("contact");
    if ((await countHits("contact", key, RATE_WINDOW_MS)) >= RATE_LIMIT) {
      return fail(429, { ok: false, code: "rate-limited" });
    }

    const db = getServiceClient();
    if (!db) return fail(503, { ok: false, code: "unavailable" });

    const v = parsed.data;
    const { error } = await db.from("contact_messages").insert({
      name: v.name,
      organisation: v.organisation,
      role: v.role,
      email: v.email,
      sender_type: v.senderType,
      message: v.message,
    });
    if (error) {
      console.error("[wcpi] contact insert failed:", error.code, error.message);
      return fail(500, { ok: false, code: "error" });
    }
    await recordHit("contact", key);
    return { ok: true };
  });
