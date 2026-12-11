import { z } from "zod";
import { emailField } from "./contact-schema";

// The email-updates sign-up's rules, shared by the browser (for instant
// feedback) and the server (which re-checks everything before saving).

export const newsletterSchema = z.object({
  email: emailField,
  // The list is for adults and organisations. Under-18s are pointed to the
  // engagement platform instead, so no minor's address is stored.
  adult: z.literal(true, {
    errorMap: () => ({ message: "Please confirm you're 18 or over." }),
  }),
});

export type NewsletterInput = z.input<typeof newsletterSchema>;
export type NewsletterField = keyof NewsletterInput;
export type NewsletterFieldErrors = Partial<Record<NewsletterField, string>>;

export type NewsletterResult =
  | { ok: true }
  | {
      ok: false;
      code: "invalid" | "rejected" | "too-fast" | "rate-limited" | "unavailable" | "error";
      fieldErrors?: NewsletterFieldErrors;
    };
