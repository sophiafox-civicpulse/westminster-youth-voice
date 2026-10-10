import { z } from "zod";

// The contact form's rules, shared by the browser (for instant feedback) and
// the server (which re-checks everything before saving).

export const SENDER_TYPES = [
  { value: "school", label: "School or teacher" },
  { value: "council", label: "Councillor or council officer" },
  { value: "youth-organisation", label: "Youth organisation" },
  { value: "press", label: "Press" },
  { value: "other", label: "Other" },
] as const;

export type SenderType = (typeof SENDER_TYPES)[number]["value"];

const senderValues = SENDER_TYPES.map((s) => s.value) as [SenderType, ...SenderType[]];

export const MESSAGE_MIN = 20;
export const MESSAGE_MAX = 2000;

/** Characters as people (and Postgres char_length) count them. */
export function characterCount(text: string): number {
  return Array.from(text).length;
}

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer.`)
    .transform((v) => (v === "" ? null : v));

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Please enter your name.")
    .max(100, "Name must be 100 characters or fewer."),
  organisation: optionalText(150, "Organisation"),
  role: optionalText(100, "Role"),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address.")
    .max(254, "Email address is too long.")
    .email("Please enter a valid email address, like name@example.org."),
  senderType: z.enum(senderValues, {
    errorMap: () => ({ message: "Please choose who you're getting in touch as." }),
  }),
  message: z
    .string()
    .trim()
    .max(MESSAGE_MAX, `Please keep your message under ${MESSAGE_MAX} characters.`)
    // Counted in characters, as the database counts them: an emoji is one
    // character here but two in .length.
    .refine(
      (v) => characterCount(v) >= MESSAGE_MIN,
      `Please write at least ${MESSAGE_MIN} characters.`,
    ),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactFieldErrors = Partial<Record<keyof ContactInput, string>>;

export function fieldErrors(error: z.ZodError): ContactFieldErrors {
  const out: ContactFieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof ContactInput | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}

export type ContactResult =
  | { ok: true }
  | {
      ok: false;
      code: "invalid" | "rejected" | "too-fast" | "rate-limited" | "unavailable" | "error";
      fieldErrors?: ContactFieldErrors;
    };
