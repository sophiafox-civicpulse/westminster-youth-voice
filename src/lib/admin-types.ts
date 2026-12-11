// Shapes shared by the admin server functions and the /admin screens.

export type MessageStatus = "new" | "handled";

export type ContactMessage = {
  id: string;
  created_at: string;
  name: string;
  organisation: string | null;
  role: string | null;
  email: string;
  sender_type: string;
  message: string;
  status: MessageStatus;
  handled_at: string | null;
};

/** Someone on the email-updates list (newsletter_subscribers). */
export type Subscriber = {
  id: string;
  created_at: string;
  email: string;
};

/**
 * How the list compares with Resend, which sends the updates:
 *  - "off": Resend isn't connected, so updates go out by hand, in BCC.
 *  - "synced": people who unsubscribed in Resend have been removed here.
 *  - "failed": Resend couldn't be read; the list may include people who left.
 */
export type SubscriberList = {
  subscribers: Subscriber[];
  mailingList: "off" | "synced" | "failed";
  /** Unsubscribed in Resend, and removed here just now. */
  removed: number;
  /** On this list but not in Resend yet. */
  missing: number;
};

export type Partner = {
  id: string;
  name: string;
  logo_path: string | null;
  logoUrl: string | null;
  website_url: string | null;
  description: string | null;
  published: boolean;
  sort_order: number;
};

export type PublicPartner = Pick<
  Partner,
  "id" | "name" | "logoUrl" | "website_url" | "description"
>;

export type LatestUpdate = {
  body: string;
  update_date: string;
  published: boolean;
};

export const UPDATE_MAX = 280;
export const PARTNER_DESCRIPTION_MAX = 200;
export const LOGO_MAX_BYTES = 1024 * 1024;
export const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;

export type AdminErrorCode =
  "unauthorised" | "rate-limited" | "forbidden" | "invalid" | "unavailable" | "error";

export type AdminResult<T> =
  { ok: true; data: T } | { ok: false; code: AdminErrorCode; message?: string };
