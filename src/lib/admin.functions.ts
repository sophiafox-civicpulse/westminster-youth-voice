import { createServerFn } from "@tanstack/react-start";
import { setResponseStatus } from "@tanstack/react-start/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import {
  LOGO_MAX_BYTES,
  LOGO_TYPES,
  PARTNER_DESCRIPTION_MAX,
  UPDATE_MAX,
  type AdminErrorCode,
  type AdminResult,
  type ContactMessage,
  type LatestUpdate,
  type Partner,
  type Subscriber,
  type SubscriberList,
} from "./admin-types";
import { listUpdatesContacts, removeUpdatesContact, resendConfigured } from "./email.server";
import {
  clientKey,
  constantTimeEqual,
  countHits,
  isSameOrigin,
  recordHit,
  sleep,
} from "./security.server";
import { getServiceClient, LOGO_BUCKET, logoUrl } from "./supabase.server";

// /admin is gated by one shared passkey, ADMIN_PASSKEY, set as a Lovable
// Cloud secret. Every admin call sends the passkey and is re-verified here;
// the service role key is only ever used inside these functions.

const FAIL_LIMIT = 5;
const FAIL_WINDOW_MS = 15 * 60 * 1000;
const FAIL_DELAY_MS = 1_000;

function fail<T>(status: number, code: AdminErrorCode, message?: string): AdminResult<T> {
  setResponseStatus(status);
  return message ? { ok: false, code, message } : { ok: false, code };
}

type Guarded = { passkey?: unknown };

async function withAdmin<T>(
  input: Guarded,
  action: (db: SupabaseClient) => Promise<AdminResult<T>>,
): Promise<AdminResult<T>> {
  if (!isSameOrigin()) return fail(403, "forbidden");

  const key = await clientKey("admin");
  if ((await countHits("admin-fail", key, FAIL_WINDOW_MS)) >= FAIL_LIMIT) {
    await sleep(FAIL_DELAY_MS);
    return fail(429, "rate-limited");
  }

  const expected = process.env["ADMIN_PASSKEY"]?.trim();
  const given = typeof input.passkey === "string" ? input.passkey : "";
  const valid =
    Boolean(expected) && given.length > 0 && (await constantTimeEqual(given, expected!));
  if (!valid) {
    if (!expected) console.warn("[civic-pulse] ADMIN_PASSKEY is not set; /admin is locked.");
    await recordHit("admin-fail", key);
    await sleep(FAIL_DELAY_MS);
    return fail(401, "unauthorised");
  }

  const db = getServiceClient();
  if (!db) return fail(503, "unavailable", "The database is not connected.");
  try {
    return await action(db);
  } catch (error) {
    console.error(
      "[civic-pulse] admin action failed:",
      error instanceof Error ? error.message : error,
    );
    return fail(500, "error");
  }
}

type AdminInput = {
  passkey?: unknown;
  status?: unknown;
  id?: unknown;
  partner?: unknown;
  update?: unknown;
};

const asObject = (d: unknown) =>
  (d && typeof d === "object" && !(d instanceof FormData) ? d : {}) as AdminInput;

function dbError<T>(error: { message: string } | null): AdminResult<T> | null {
  if (!error) return null;
  console.error("[civic-pulse] admin query failed:", error.message);
  return fail(500, "error");
}

// --------------------------------------------------------------------------
// Sign in
// --------------------------------------------------------------------------

export const adminVerify = createServerFn({ method: "POST" })
  .validator(asObject)
  .handler(async ({ data }) => withAdmin<true>(data, async () => ({ ok: true, data: true })));

// --------------------------------------------------------------------------
// Inbox
// --------------------------------------------------------------------------

const statusFilter = z.enum(["all", "new", "handled"]).catch("all");

/** Contact messages are kept for 12 months. */
async function purgeOldMessages(db: SupabaseClient) {
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - 12);
  await db.from("contact_messages").delete().lt("created_at", cutoff.toISOString());
}

async function fetchMessages(db: SupabaseClient, filter: "all" | "new" | "handled") {
  let query = db
    .from("contact_messages")
    .select(
      "id, created_at, name, organisation, role, email, sender_type, message, status, handled_at",
    )
    .order("created_at", { ascending: false })
    .limit(1000);
  if (filter !== "all") query = query.eq("status", filter);
  return query;
}

export const adminListMessages = createServerFn({ method: "POST" })
  .validator(asObject)
  .handler(async ({ data }) =>
    withAdmin<ContactMessage[]>(data, async (db) => {
      await purgeOldMessages(db);
      const { data: rows, error } = await fetchMessages(db, statusFilter.parse(data.status));
      return (
        dbError<ContactMessage[]>(error) ?? { ok: true, data: (rows ?? []) as ContactMessage[] }
      );
    }),
  );

const idSchema = z.string().uuid();

export const adminSetMessageStatus = createServerFn({ method: "POST" })
  .validator(asObject)
  .handler(async ({ data }) =>
    withAdmin<true>(data, async (db) => {
      const id = idSchema.safeParse(data.id);
      const status = z.enum(["new", "handled"]).safeParse(data.status);
      if (!id.success || !status.success) return fail(400, "invalid");
      const { error } = await db
        .from("contact_messages")
        .update({
          status: status.data,
          handled_at: status.data === "handled" ? new Date().toISOString() : null,
        })
        .eq("id", id.data);
      return dbError<true>(error) ?? { ok: true, data: true };
    }),
  );

export const adminDeleteMessage = createServerFn({ method: "POST" })
  .validator(asObject)
  .handler(async ({ data }) =>
    withAdmin<true>(data, async (db) => {
      const id = idSchema.safeParse(data.id);
      if (!id.success) return fail(400, "invalid");
      const { error } = await db.from("contact_messages").delete().eq("id", id.data);
      return dbError<true>(error) ?? { ok: true, data: true };
    }),
  );

/** Neutralises values a spreadsheet would treat as a formula. */
function csvCell(value: string | null): string {
  let v = value ?? "";
  if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`;
  return `"${v.replace(/"/g, '""')}"`;
}

export const adminExportMessages = createServerFn({ method: "POST" })
  .validator(asObject)
  .handler(async ({ data }) =>
    withAdmin<string>(data, async (db) => {
      const { data: rows, error } = await fetchMessages(db, statusFilter.parse(data.status));
      const failed = dbError<string>(error);
      if (failed) return failed;
      const header = [
        "created_at",
        "name",
        "organisation",
        "role",
        "email",
        "sender_type",
        "message",
        "status",
        "handled_at",
      ];
      const lines = ((rows ?? []) as ContactMessage[]).map((r) =>
        [
          r.created_at,
          r.name,
          r.organisation,
          r.role,
          r.email,
          r.sender_type,
          r.message,
          r.status,
          r.handled_at,
        ]
          .map(csvCell)
          .join(","),
      );
      return { ok: true, data: [header.join(","), ...lines].join("\r\n") };
    }),
  );

// --------------------------------------------------------------------------
// Email updates (newsletter_subscribers)
// --------------------------------------------------------------------------

// The database returns at most 1,000 rows per request, so the list is read
// in pages: a mailing list must never be cut short without anyone noticing.
const SUBSCRIBER_PAGE = 1000;
const SUBSCRIBER_MAX_PAGES = 50;

async function fetchSubscribers(
  db: SupabaseClient,
): Promise<{ rows: Subscriber[]; error: { message: string } | null }> {
  const rows: Subscriber[] = [];
  for (let page = 0; page < SUBSCRIBER_MAX_PAGES; page++) {
    const from = page * SUBSCRIBER_PAGE;
    const { data, error } = await db
      .from("newsletter_subscribers")
      .select("id, created_at, email")
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, from + SUBSCRIBER_PAGE - 1);
    if (error) return { rows: [], error };
    rows.push(...((data ?? []) as Subscriber[]));
    if ((data ?? []).length < SUBSCRIBER_PAGE) break;
  }
  return { rows, error: null };
}

const DELETE_BATCH = 100;

/**
 * The list, after removing anyone who unsubscribed through the link in an
 * update. Resend records that; without this they would stay in our database.
 */
async function currentSubscribers(
  db: SupabaseClient,
): Promise<{ list: SubscriberList; error: { message: string } | null }> {
  const { rows, error } = await fetchSubscribers(db);
  const list: SubscriberList = { subscribers: rows, mailingList: "off", removed: 0, missing: 0 };
  if (error || !resendConfigured()) return { list, error };

  const contacts = await listUpdatesContacts();
  if (!contacts) return { list: { ...list, mailingList: "failed" }, error: null };

  const gone = rows.filter((r) => contacts.get(r.email.toLowerCase()) === true);
  for (let i = 0; i < gone.length; i += DELETE_BATCH) {
    const ids = gone.slice(i, i + DELETE_BATCH).map((r) => r.id);
    const { error: deleteError } = await db.from("newsletter_subscribers").delete().in("id", ids);
    if (deleteError) return { list, error: deleteError };
  }
  const subscribers = rows.filter((r) => contacts.get(r.email.toLowerCase()) !== true);
  const missing = subscribers.filter((r) => !contacts.has(r.email.toLowerCase())).length;
  return {
    list: { subscribers, mailingList: "synced", removed: gone.length, missing },
    error: null,
  };
}

export const adminListSubscribers = createServerFn({ method: "POST" })
  .validator(asObject)
  .handler(async ({ data }) =>
    withAdmin<SubscriberList>(data, async (db) => {
      const { list, error } = await currentSubscribers(db);
      return dbError<SubscriberList>(error) ?? { ok: true, data: list };
    }),
  );

export const adminDeleteSubscriber = createServerFn({ method: "POST" })
  .validator(asObject)
  .handler(async ({ data }) =>
    withAdmin<{ resendFailed: boolean }>(data, async (db) => {
      const id = idSchema.safeParse(data.id);
      if (!id.success) return fail(400, "invalid");
      const { data: row, error } = await db
        .from("newsletter_subscribers")
        .delete()
        .eq("id", id.data)
        .select("email")
        .maybeSingle();
      const failed = dbError<{ resendFailed: boolean }>(error);
      if (failed) return failed;
      // Off our list either way. If Resend still has them, the admin is told.
      const resendFailed =
        row !== null && resendConfigured() && !(await removeUpdatesContact(row.email));
      return { ok: true, data: { resendFailed } };
    }),
  );

export const adminExportSubscribers = createServerFn({ method: "POST" })
  .validator(asObject)
  .handler(async ({ data }) =>
    withAdmin<string>(data, async (db) => {
      const { list, error } = await currentSubscribers(db);
      const failed = dbError<string>(error);
      if (failed) return failed;
      const lines = list.subscribers.map((r) => [r.email, r.created_at].map(csvCell).join(","));
      return { ok: true, data: [["email", "signed_up_at"].join(","), ...lines].join("\r\n") };
    }),
  );

// --------------------------------------------------------------------------
// Partners
// --------------------------------------------------------------------------

function toPartner(row: Omit<Partner, "logoUrl">): Partner {
  return { ...row, logoUrl: logoUrl(row.logo_path) };
}

async function removeLogo(db: SupabaseClient, path: string, context: string): Promise<void> {
  const { error } = await db.storage.from(LOGO_BUCKET).remove([path]);
  if (error) console.error(`[civic-pulse] ${context}:`, error.message);
}

export const adminListPartners = createServerFn({ method: "POST" })
  .validator(asObject)
  .handler(async ({ data }) =>
    withAdmin<Partner[]>(data, async (db) => {
      const { data: rows, error } = await db
        .from("partners")
        .select("id, name, logo_path, website_url, description, published, sort_order")
        .order("sort_order")
        .order("name");
      return (
        dbError<Partner[]>(error) ?? {
          ok: true,
          data: ((rows ?? []) as Omit<Partner, "logoUrl">[]).map(toPartner),
        }
      );
    }),
  );

const partnerSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Name is required.").max(120),
  website_url: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => v === "" || /^https?:\/\/[^\s]+$/i.test(v),
      "Use a full address starting https://",
    )
    .transform((v) => v || null),
  description: z
    .string()
    .trim()
    .max(PARTNER_DESCRIPTION_MAX)
    .transform((v) => v || null),
  published: z.boolean(),
  sort_order: z.coerce.number().int().min(-1000).max(1000),
});

export const adminSavePartner = createServerFn({ method: "POST" })
  .validator(asObject)
  .handler(async ({ data }) =>
    withAdmin<Partner>(data, async (db) => {
      const parsed = partnerSchema.safeParse(data.partner);
      if (!parsed.success) return fail(400, "invalid", parsed.error.issues[0]?.message);
      const { id, ...fields } = parsed.data;
      const row = { ...fields, updated_at: new Date().toISOString() };
      const query = id
        ? db.from("partners").update(row).eq("id", id)
        : db.from("partners").insert(row);
      const { data: saved, error } = await query
        .select("id, name, logo_path, website_url, description, published, sort_order")
        .single();
      return (
        dbError<Partner>(error) ?? { ok: true, data: toPartner(saved as Omit<Partner, "logoUrl">) }
      );
    }),
  );

export const adminDeletePartner = createServerFn({ method: "POST" })
  .validator(asObject)
  .handler(async ({ data }) =>
    withAdmin<true>(data, async (db) => {
      const id = idSchema.safeParse(data.id);
      if (!id.success) return fail(400, "invalid");
      const { data: existing } = await db
        .from("partners")
        .select("logo_path")
        .eq("id", id.data)
        .maybeSingle();
      const { error } = await db.from("partners").delete().eq("id", id.data);
      if (!error && existing?.logo_path) {
        await removeLogo(db, existing.logo_path, "deleted partner logo cleanup failed");
      }
      return dbError<true>(error) ?? { ok: true, data: true };
    }),
  );

/** Checks the file's first bytes, not just its declared type. */
function sniffImage(bytes: Uint8Array): (typeof LOGO_TYPES)[number] | null {
  const starts = (sig: number[], offset = 0) => sig.every((b, i) => bytes[offset + i] === b);
  if (starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (starts([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (starts([0x52, 0x49, 0x46, 0x46]) && starts([0x57, 0x45, 0x42, 0x50], 8)) return "image/webp";
  return null;
}

const EXTENSIONS: Record<(typeof LOGO_TYPES)[number], string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export const adminUploadLogo = createServerFn({ method: "POST" })
  .validator((d: unknown) => {
    if (!(d instanceof FormData)) throw new Error("Expected form data");
    return d;
  })
  .handler(async ({ data }) =>
    withAdmin<Partner>({ passkey: data.get("passkey") }, async (db) => {
      const id = idSchema.safeParse(data.get("partnerId"));
      const file = data.get("file");
      if (!id.success || !(file instanceof File)) return fail(400, "invalid");
      if (file.size > LOGO_MAX_BYTES)
        return fail(400, "invalid", "The logo must be 1MB or smaller.");
      const bytes = new Uint8Array(await file.arrayBuffer());
      const type = sniffImage(bytes);
      if (!type) return fail(400, "invalid", "The logo must be a PNG, JPEG or WebP image.");

      const { data: existing, error: findError } = await db
        .from("partners")
        .select("logo_path")
        .eq("id", id.data)
        .maybeSingle();
      if (findError || !existing) return fail(404, "invalid", "Partner not found.");

      const path = `${id.data}/${crypto.randomUUID()}.${EXTENSIONS[type]}`;
      const { error: uploadError } = await db.storage
        .from(LOGO_BUCKET)
        .upload(path, bytes, { contentType: type, upsert: false, cacheControl: "31536000" });
      if (uploadError) {
        console.error("[civic-pulse] logo upload failed:", uploadError.message);
        return fail(500, "error");
      }
      const { data: saved, error } = await db
        .from("partners")
        .update({ logo_path: path, updated_at: new Date().toISOString() })
        .eq("id", id.data)
        .select("id, name, logo_path, website_url, description, published, sort_order")
        .single();
      if (error) {
        // The upload completed but the database did not. Remove the new file
        // immediately so a transient query failure cannot leave it orphaned.
        await removeLogo(db, path, "failed upload rollback cleanup failed");
      } else if (existing.logo_path) {
        await removeLogo(db, existing.logo_path, "replaced partner logo cleanup failed");
      }
      return (
        dbError<Partner>(error) ?? { ok: true, data: toPartner(saved as Omit<Partner, "logoUrl">) }
      );
    }),
  );

// --------------------------------------------------------------------------
// Latest update
// --------------------------------------------------------------------------

export const adminGetUpdate = createServerFn({ method: "POST" })
  .validator(asObject)
  .handler(async ({ data }) =>
    withAdmin<LatestUpdate | null>(data, async (db) => {
      const { data: row, error } = await db
        .from("site_updates")
        .select("body, update_date, published")
        .eq("id", 1)
        .maybeSingle();
      return (
        dbError<LatestUpdate | null>(error) ?? { ok: true, data: (row as LatestUpdate) ?? null }
      );
    }),
  );

const updateSchema = z.object({
  body: z.string().trim().min(1, "Write the update first.").max(UPDATE_MAX),
  update_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date."),
  published: z.boolean(),
});

export const adminSaveUpdate = createServerFn({ method: "POST" })
  .validator(asObject)
  .handler(async ({ data }) =>
    withAdmin<LatestUpdate>(data, async (db) => {
      const parsed = updateSchema.safeParse(data.update);
      if (!parsed.success) return fail(400, "invalid", parsed.error.issues[0]?.message);
      const { data: row, error } = await db
        .from("site_updates")
        .upsert({ id: 1, ...parsed.data, updated_at: new Date().toISOString() })
        .select("body, update_date, published")
        .single();
      return dbError<LatestUpdate>(error) ?? { ok: true, data: row as LatestUpdate };
    }),
  );
