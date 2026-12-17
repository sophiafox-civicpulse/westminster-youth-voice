import { Link } from "@tanstack/react-router";
import { Check, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { contact } from "@/content/contact";
import { site } from "@/data/site";
import {
  characterCount,
  contactSchema,
  fieldErrors,
  MESSAGE_MAX,
  SENDER_TYPES,
  type ContactFieldErrors,
  type ContactInput,
  type ContactResult,
} from "@/lib/contact-schema";
import { getContactFormToken, submitContactMessage } from "@/lib/contact.functions";
import { Field, FormStack, SelectInput, TextArea, TextInput } from "./form/Field";
import { PillButton } from "./Pill";

const copy = contact.form;
const FIELD_ORDER: (keyof ContactInput)[] = [
  "name",
  "organisation",
  "role",
  "email",
  "senderType",
  "message",
];

type Values = Record<keyof ContactInput, string>;
const EMPTY: Values = {
  name: "",
  organisation: "",
  role: "",
  email: "",
  senderType: "",
  message: "",
};

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; email: string }
  | { kind: "error"; message: string; focusBox: boolean };

type TokenStatus = "loading" | "ready" | "error";

function errorMessage(result: Exclude<ContactResult, { ok: true }>): string {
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

/**
 * The contact form for adults and organisations. Everything is re-checked on
 * the server; the browser checks only to give instant feedback. On failure
 * nothing the person typed is lost.
 */
export function ContactForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [token, setToken] = useState<string | null>(null);
  const [tokenStatus, setTokenStatus] = useState<TokenStatus>("loading");
  const honeypot = useRef<HTMLInputElement>(null);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const errorBox = useRef<HTMLDivElement>(null);

  const loadToken = () => {
    setTokenStatus("loading");
    setToken(null);
    return getContactFormToken()
      .then((r) => {
        setToken(r.token);
        setTokenStatus("ready");
      })
      .catch(() => {
        setToken(null);
        setTokenStatus("error");
      });
  };

  useEffect(() => {
    void loadToken();
  }, []);

  useEffect(() => {
    if (status.kind === "success") successHeading.current?.focus();
    if (status.kind === "error" && status.focusBox) errorBox.current?.focus();
  }, [status]);

  const set = (key: keyof Values) => (value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const focusFirstError = (errs: ContactFieldErrors) => {
    const first = FIELD_ORDER.find((k) => errs[k]);
    if (first) document.getElementById(`contact-${first}`)?.focus();
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === "submitting") return;

    const parsed = contactSchema.safeParse(values);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      setStatus({ kind: "error", message: copy.errors.invalid, focusBox: false });
      focusFirstError(errs);
      return;
    }

    setErrors({});
    setStatus({ kind: "submitting" });
    try {
      const result = await submitContactMessage({
        data: { ...values, website: honeypot.current?.value ?? "", token },
      });
      if (result.ok) {
        setStatus({ kind: "success", email: values.email.trim() });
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

  if (status.kind === "success") {
    return (
      <div
        className="border border-navy bg-white p-6 animate-in fade-in slide-in-from-bottom-2 duration-500 md:p-8"
        role="status"
      >
        <Check aria-hidden="true" size={36} strokeWidth={1.25} className="text-navy" />
        <h3
          ref={successHeading}
          tabIndex={-1}
          className="mt-4 font-sans text-xl font-semibold text-navy focus:outline-none"
        >
          {copy.successHeading}
        </h3>
        <p className="mt-2 text-lg">{copy.success.replace("{email}", status.email)}</p>
      </div>
    );
  }

  const submitting = status.kind === "submitting";
  const fields = copy.fields;

  return (
    <div>
      <p className="mb-8 max-w-[560px] border-l-4 border-orange pl-4 text-ink">
        {copy.audienceLead}{" "}
        <Link to="/get-involved" className="text-link">
          {copy.audienceLink}
        </Link>
        .
      </p>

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
          className="mb-8 max-w-[560px] border-2 border-orange-deep bg-white p-5 animate-in fade-in slide-in-from-bottom-2 duration-300 focus:outline-none"
        >
          <p className="font-semibold text-orange-deep">{copy.errorHeading}</p>
          <p className="mt-1">{status.message}</p>
          <p className="mt-2">
            {copy.errors.emailFallback}{" "}
            <a href={`mailto:${site.contactEmail}`} className="text-link">
              {site.contactEmail}
            </a>
            .
          </p>
        </div>
      )}

      {tokenStatus === "error" && status.kind !== "error" && (
        <div
          role="alert"
          className="mb-8 max-w-[560px] border-2 border-orange-deep bg-white p-5 animate-in fade-in slide-in-from-bottom-2 duration-300"
        >
          <p className="font-semibold text-orange-deep">{copy.errorHeading}</p>
          <p className="mt-1">{copy.errors.general}</p>
          <p className="mt-2">
            {copy.errors.emailFallback}{" "}
            <a href={`mailto:${site.contactEmail}`} className="text-link">
              {site.contactEmail}
            </a>
            .
          </p>
          <button
            type="button"
            className="text-link mt-3 min-h-11"
            onClick={() => void loadToken()}
          >
            Try again
          </button>
        </div>
      )}

      <FormStack method="post" noValidate onSubmit={onSubmit} aria-busy={submitting}>
        <Field id="contact-name" label={fields.name} required error={errors.name}>
          {(describedBy, invalid) => (
            <TextInput
              id="contact-name"
              name="name"
              autoComplete="name"
              required
              maxLength={100}
              value={values.name}
              onChange={(e) => set("name")(e.target.value)}
              describedBy={describedBy}
              invalid={invalid}
            />
          )}
        </Field>

        <Field
          id="contact-organisation"
          label={fields.organisation}
          optionalLabel={fields.optional}
          error={errors.organisation}
        >
          {(describedBy, invalid) => (
            <TextInput
              id="contact-organisation"
              name="organisation"
              autoComplete="organization"
              maxLength={150}
              value={values.organisation}
              onChange={(e) => set("organisation")(e.target.value)}
              describedBy={describedBy}
              invalid={invalid}
            />
          )}
        </Field>

        <Field
          id="contact-role"
          label={fields.role}
          optionalLabel={fields.optional}
          error={errors.role}
        >
          {(describedBy, invalid) => (
            <TextInput
              id="contact-role"
              name="role"
              autoComplete="organization-title"
              maxLength={100}
              value={values.role}
              onChange={(e) => set("role")(e.target.value)}
              describedBy={describedBy}
              invalid={invalid}
            />
          )}
        </Field>

        <Field id="contact-email" label={fields.email} required error={errors.email}>
          {(describedBy, invalid) => (
            <TextInput
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              maxLength={254}
              value={values.email}
              onChange={(e) => set("email")(e.target.value)}
              describedBy={describedBy}
              invalid={invalid}
            />
          )}
        </Field>

        <Field id="contact-senderType" label={fields.senderType} required error={errors.senderType}>
          {(describedBy, invalid) => (
            <SelectInput
              id="contact-senderType"
              name="senderType"
              required
              value={values.senderType}
              onChange={(e) => set("senderType")(e.target.value)}
              describedBy={describedBy}
              invalid={invalid}
            >
              <option value="">{fields.senderTypePrompt}</option>
              {SENDER_TYPES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </SelectInput>
          )}
        </Field>

        <Field
          id="contact-message"
          label={fields.message}
          required
          hint={fields.messageHint}
          error={errors.message}
        >
          {(describedBy, invalid) => (
            <>
              <TextArea
                id="contact-message"
                name="message"
                required
                rows={7}
                maxLength={MESSAGE_MAX}
                value={values.message}
                onChange={(e) => set("message")(e.target.value)}
                describedBy={describedBy}
                invalid={invalid}
              />
              <p className="tabular text-right text-sm text-navy" aria-hidden="true">
                {characterCount(values.message.trim())} / {MESSAGE_MAX}
              </p>
            </>
          )}
        </Field>

        {/* Honeypot: hidden from people and assistive technology. Bots fill it in. */}
        <div
          aria-hidden="true"
          tabIndex={-1}
          className="absolute -left-[10000px] h-px w-px overflow-hidden"
        >
          <label htmlFor="contact-website">Leave this field empty</label>
          <input
            ref={honeypot}
            id="contact-website"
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
    </div>
  );
}
