import { Link } from "@tanstack/react-router";
import { Check, LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { newsletter as copy } from "@/content/newsletter";
import { site } from "@/data/site";
import { fieldErrors } from "@/lib/contact-schema";
import {
  newsletterSchema,
  type NewsletterField,
  type NewsletterFieldErrors,
  type NewsletterResult,
} from "@/lib/newsletter-schema";
import { getNewsletterFormToken, subscribeToUpdates } from "@/lib/newsletter.functions";
import { Field, FieldError, FormStack, TextInput } from "./form/Field";
import { PillButton } from "./Pill";

const FIELD_ORDER: NewsletterField[] = ["email", "adult"];

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; email: string }
  | { kind: "error"; message: string; focusBox: boolean };

type TokenStatus = "waiting" | "loading" | "ready" | "error";

function errorMessage(result: Exclude<NewsletterResult, { ok: true }>): string {
  switch (result.code) {
    case "invalid":
      return copy.errors.invalid;
    case "too-fast":
      return copy.errors.tooFast;
    case "rate-limited":
      return copy.errors.rateLimited;
    default:
      return copy.errors.general;
  }
}

function ContactEmailLink() {
  return (
    <a href={`mailto:${site.contactEmail}`} className="text-link break-words">
      {site.contactEmail}
    </a>
  );
}

/**
 * "Get updates from Civic Pulse": the email sign-up in the footer's navy band. Like the
 * contact form, everything is re-checked on the server and nothing typed is
 * lost on failure. The form's token is requested only when the form comes
 * near the screen, so a page view that never reaches the footer costs no
 * server call.
 */
export function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [adult, setAdult] = useState(false);
  const [errors, setErrors] = useState<NewsletterFieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [token, setToken] = useState<string | null>(null);
  const [tokenStatus, setTokenStatus] = useState<TokenStatus>("waiting");
  const card = useRef<HTMLDivElement>(null);
  const requested = useRef(false);
  const honeypot = useRef<HTMLInputElement>(null);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const errorBox = useRef<HTMLDivElement>(null);

  const loadToken = useCallback(() => {
    requested.current = true;
    setTokenStatus("loading");
    setToken(null);
    return getNewsletterFormToken()
      .then((r) => {
        setToken(r.token);
        setTokenStatus("ready");
      })
      .catch(() => {
        setToken(null);
        setTokenStatus("error");
      });
  }, []);

  const requestToken = useCallback(() => {
    if (!requested.current) void loadToken();
  }, [loadToken]);

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      requestToken();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          requestToken();
        }
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [requestToken]);

  useEffect(() => {
    if (status.kind === "success") successHeading.current?.focus();
    if (status.kind === "error" && status.focusBox) errorBox.current?.focus();
  }, [status]);

  const focusFirstError = (errs: NewsletterFieldErrors) => {
    const first = FIELD_ORDER.find((k) => errs[k]);
    if (first) document.getElementById(`updates-${first}`)?.focus();
  };

  const clearError = (key: NewsletterField) => {
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === "submitting") return;

    const parsed = newsletterSchema.safeParse({ email, adult });
    if (!parsed.success) {
      const errs = fieldErrors<NewsletterField>(parsed.error);
      setErrors(errs);
      setStatus({ kind: "error", message: copy.errors.invalid, focusBox: false });
      focusFirstError(errs);
      return;
    }

    setErrors({});
    setStatus({ kind: "submitting" });
    try {
      const result = await subscribeToUpdates({
        data: { email, adult, website: honeypot.current?.value ?? "", token },
      });
      if (result.ok) {
        setStatus({ kind: "success", email: email.trim() });
        return;
      }
      if (result.code === "rejected") void loadToken();
      if (result.fieldErrors) {
        setErrors(result.fieldErrors);
        setStatus({ kind: "error", message: errorMessage(result), focusBox: false });
        focusFirstError(result.fieldErrors);
        return;
      }
      setStatus({ kind: "error", message: errorMessage(result), focusBox: true });
    } catch {
      setStatus({ kind: "error", message: copy.errors.general, focusBox: true });
    }
  }

  const submitting = status.kind === "submitting";
  const adultDescribedBy = ["updates-adult-hint", errors.adult && "updates-adult-error"]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <h2 id="updates-title" className="label text-paper">
        {copy.label}
      </h2>
      <p className="mt-6 max-w-[48ch] text-paper">{copy.lead}</p>

      <div ref={card} className="mt-6 max-w-[560px] bg-white p-6 text-ink md:p-8">
        {status.kind === "success" ? (
          <div role="status" className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <Check aria-hidden="true" size={32} strokeWidth={1.25} className="text-navy" />
            <h3
              ref={successHeading}
              tabIndex={-1}
              className="mt-3 font-sans text-xl font-semibold text-navy focus:outline-none"
            >
              {copy.successHeading}
            </h3>
            <p className="mt-2">
              {copy.success.replace("{email}", status.email)} <ContactEmailLink />.
            </p>
          </div>
        ) : (
          <>
            <noscript>
              <p className="mb-6 font-semibold text-navy">
                {copy.errors.emailFallback} {site.contactEmail}.
              </p>
            </noscript>

            {status.kind === "error" && (
              <div
                ref={errorBox}
                tabIndex={-1}
                role="alert"
                className="mb-6 border-l-4 border-orange-deep pl-4 animate-in fade-in slide-in-from-bottom-2 duration-300 focus:outline-none"
              >
                <p className="font-semibold text-orange-deep">{copy.errorHeading}</p>
                <p className="mt-1">{status.message}</p>
                <p className="mt-1">
                  {copy.errors.emailFallback} <ContactEmailLink />.
                </p>
              </div>
            )}

            {tokenStatus === "error" && status.kind !== "error" && (
              <div
                role="alert"
                className="mb-6 border-l-4 border-orange-deep pl-4 animate-in fade-in slide-in-from-bottom-2 duration-300"
              >
                <p className="font-semibold text-orange-deep">{copy.errorHeading}</p>
                <p className="mt-1">{copy.errors.general}</p>
                <p className="mt-1">
                  {copy.errors.emailFallback} <ContactEmailLink />.
                </p>
                <button
                  type="button"
                  className="text-link mt-2 min-h-11"
                  onClick={() => void loadToken()}
                >
                  {copy.retry}
                </button>
              </div>
            )}

            <FormStack
              method="post"
              noValidate
              onSubmit={onSubmit}
              onFocus={requestToken}
              aria-labelledby="updates-title"
              aria-busy={submitting}
              className="gap-5"
            >
              <Field id="updates-email" label={copy.fields.email} required error={errors.email}>
                {(describedBy, invalid) => (
                  <TextInput
                    id="updates-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearError("email");
                    }}
                    describedBy={describedBy}
                    invalid={invalid}
                  />
                )}
              </Field>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="updates-adult"
                  className="flex min-h-11 cursor-pointer items-center gap-3 self-start text-sm font-semibold text-ink"
                >
                  <input
                    id="updates-adult"
                    name="adult"
                    type="checkbox"
                    required
                    checked={adult}
                    onChange={(e) => {
                      setAdult(e.target.checked);
                      clearError("adult");
                    }}
                    aria-describedby={adultDescribedBy}
                    aria-invalid={errors.adult ? true : undefined}
                    className="size-5 shrink-0 cursor-pointer accent-navy"
                  />
                  {copy.fields.adult}
                </label>
                <p id="updates-adult-hint" className="text-sm text-navy">
                  {copy.audience}{" "}
                  <Link to="/get-involved" className="text-link">
                    {copy.audienceLink}
                  </Link>
                  .
                </p>
                {errors.adult && <FieldError id="updates-adult-error">{errors.adult}</FieldError>}
              </div>

              {/* Honeypot: hidden from people and assistive technology. Bots fill it in. */}
              <div
                aria-hidden="true"
                tabIndex={-1}
                className="absolute -left-[10000px] h-px w-px overflow-hidden"
              >
                <label htmlFor="updates-website">Leave this field empty</label>
                <input
                  ref={honeypot}
                  id="updates-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  defaultValue=""
                />
              </div>

              <div>
                <PillButton
                  type="submit"
                  disabled={submitting || tokenStatus !== "ready" || token === null}
                  className="disabled:cursor-default disabled:bg-navy"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle
                        aria-hidden="true"
                        size={16}
                        strokeWidth={1.5}
                        className="mr-2 inline animate-spin"
                      />
                      {copy.submitting}
                    </>
                  ) : (
                    copy.submit
                  )}
                </PillButton>
              </div>
            </FormStack>

            <p className="mt-5 text-sm text-navy">
              {copy.note}{" "}
              <Link to="/privacy" className="text-link">
                {copy.noteLink}
              </Link>
              .
            </p>
          </>
        )}
      </div>
    </div>
  );
}
