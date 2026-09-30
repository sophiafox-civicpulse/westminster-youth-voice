import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  adminDeletePartner,
  adminListPartners,
  adminSavePartner,
  adminUploadLogo,
} from "@/lib/admin.functions";
import {
  LOGO_MAX_BYTES,
  LOGO_TYPES,
  PARTNER_DESCRIPTION_MAX,
  type AdminResult,
  type Partner,
} from "@/lib/admin-types";
import { touchAdminSession } from "@/lib/admin-session";
import { Field, TextInput } from "../form/Field";
import { PillButton } from "../Pill";
import { errorText, useAdmin } from "./context";

const PERMISSION_NOTE = "Only add an organisation after it has agreed in writing to be listed.";

type Draft = {
  id?: string;
  name: string;
  website_url: string;
  description: string;
  published: boolean;
  sort_order: string;
};

const blank: Draft = {
  name: "",
  website_url: "",
  description: "",
  published: false,
  sort_order: "0",
};

const toDraft = (p: Partner): Draft => ({
  id: p.id,
  name: p.name,
  website_url: p.website_url ?? "",
  description: p.description ?? "",
  published: p.published,
  sort_order: String(p.sort_order),
});

export function PartnersEditor() {
  const { call } = useAdmin();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const result = await call(adminListPartners, {});
    if (result.ok) setPartners(result.data);
    else setError(errorText(result));
  }, [call]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section aria-labelledby="partners-title">
      <h2 id="partners-title" className="display text-[2.5rem]">
        Partners
      </h2>
      <p className="mt-2 text-sm text-navy">
        Published partners appear on /partners in sort order. {PERMISSION_NOTE}
      </p>
      <p role="status" className="sr-only">
        {status}
      </p>
      {error && (
        <p role="alert" className="mt-6 font-semibold text-orange-deep">
          {error}
        </p>
      )}

      <ul role="list" className="mt-8 flex flex-col gap-6">
        {partners.map((p) => (
          <li key={p.id}>
            <PartnerForm
              partner={p}
              onSaved={(msg) => {
                setStatus(msg);
                void load();
              }}
            />
          </li>
        ))}
        <li>
          <PartnerForm
            onSaved={(msg) => {
              setStatus(msg);
              void load();
            }}
          />
        </li>
      </ul>
    </section>
  );
}

function PartnerForm({ partner, onSaved }: { partner?: Partner; onSaved: (msg: string) => void }) {
  const { call, passkey } = useAdmin();
  const [draft, setDraft] = useState<Draft>(partner ? toDraft(partner) : blank);
  const [error, setError] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const prefix = partner ? `partner-${partner.id}` : "partner-new";
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    const result = await call(adminSavePartner, {
      partner: { ...draft, sort_order: Number(draft.sort_order) || 0 },
    });
    setBusy(false);
    if (!result.ok) return setError(errorText(result));
    if (!partner) setDraft(blank);
    onSaved(`${result.data.name} saved.`);
  }

  async function onDelete() {
    if (!partner) return;
    if (!window.confirm(`Delete ${partner.name}? This removes it from the site.`)) return;
    const result = await call(adminDeletePartner, { id: partner.id });
    if (!result.ok) return setError(errorText(result));
    onSaved(`${partner.name} deleted.`);
  }

  async function onLogo(file: File | undefined) {
    if (!partner || !file) return;
    if (file.size > LOGO_MAX_BYTES) return setError("The logo must be 1MB or smaller.");
    if (!(LOGO_TYPES as readonly string[]).includes(file.type)) {
      return setError("The logo must be a PNG, JPEG or WebP image.");
    }
    setBusy(true);
    setError(undefined);
    touchAdminSession();
    const form = new FormData();
    form.set("passkey", passkey);
    form.set("partnerId", partner.id);
    form.set("file", file);
    let result: AdminResult<Partner>;
    try {
      result = await adminUploadLogo({ data: form });
    } catch {
      result = { ok: false, code: "error" };
    }
    setBusy(false);
    if (!result.ok) return setError(errorText(result));
    onSaved(`Logo for ${partner.name} updated.`);
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-busy={busy}
      aria-labelledby={`${prefix}-title`}
      className="border border-navy bg-white p-6"
    >
      <h3 id={`${prefix}-title`} className="font-sans text-lg font-semibold text-navy">
        {partner ? partner.name : "Add a partner"}
        {partner && (
          <span className="label ml-3 text-orange-deep">
            {partner.published ? "Published" : "Hidden"}
          </span>
        )}
      </h3>
      {error && (
        <p role="alert" className="mt-3 font-semibold text-orange-deep">
          {error}
        </p>
      )}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Field id={`${prefix}-name`} label="Name" required>
          {(d, i) => (
            <TextInput
              id={`${prefix}-name`}
              maxLength={120}
              value={draft.name}
              onChange={(e) => set("name", e.target.value)}
              describedBy={d}
              invalid={i}
            />
          )}
        </Field>
        <Field id={`${prefix}-url`} label="Website" hint="Full address, starting https://">
          {(d, i) => (
            <TextInput
              id={`${prefix}-url`}
              type="url"
              maxLength={500}
              value={draft.website_url}
              onChange={(e) => set("website_url", e.target.value)}
              describedBy={d}
              invalid={i}
            />
          )}
        </Field>
        <Field
          id={`${prefix}-desc`}
          label="One-line description"
          hint={`Up to ${PARTNER_DESCRIPTION_MAX} characters.`}
        >
          {(d, i) => (
            <TextInput
              id={`${prefix}-desc`}
              maxLength={PARTNER_DESCRIPTION_MAX}
              value={draft.description}
              onChange={(e) => set("description", e.target.value)}
              describedBy={d}
              invalid={i}
            />
          )}
        </Field>
        <Field id={`${prefix}-order`} label="Sort order" hint="Lower numbers appear first.">
          {(d, i) => (
            <TextInput
              id={`${prefix}-order`}
              type="number"
              inputMode="numeric"
              value={draft.sort_order}
              onChange={(e) => set("sort_order", e.target.value)}
              describedBy={d}
              invalid={i}
            />
          )}
        </Field>
      </div>

      <label className="mt-6 flex min-h-11 items-center gap-3 font-semibold">
        <input
          type="checkbox"
          className="h-5 w-5 accent-[var(--navy)]"
          checked={draft.published}
          onChange={(e) => set("published", e.target.checked)}
        />
        Published (show on /partners)
      </label>

      {partner && (
        <div className="mt-6 flex flex-col gap-3 border-t border-dashed border-navy pt-6 md:flex-row md:items-start md:gap-8">
          {partner.logoUrl && (
            <img
              src={partner.logoUrl}
              alt={`${partner.name} logo`}
              width={120}
              height={60}
              className="h-[60px] w-[120px] object-contain"
            />
          )}
          <div className="flex flex-col gap-2">
            <label htmlFor={`${prefix}-logo`} className="text-sm font-semibold">
              Logo (PNG, JPEG or WebP, up to 1MB)
            </label>
            <input
              id={`${prefix}-logo`}
              type="file"
              accept={LOGO_TYPES.join(",")}
              aria-describedby={`${prefix}-logo-note`}
              className="min-h-11 text-sm"
              onChange={(e) => {
                void onLogo(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <p id={`${prefix}-logo-note`} className="text-sm font-semibold text-orange-deep">
              {PERMISSION_NOTE}
            </p>
          </div>
        </div>
      )}
      {!partner && (
        <p className="mt-4 text-sm text-navy">
          Save the partner first, then upload its logo. {PERMISSION_NOTE}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <PillButton type="submit" disabled={busy} className="disabled:bg-navy">
          {busy ? "Saving…" : partner ? "Save changes" : "Add partner"}
        </PillButton>
        {partner && (
          <PillButton type="button" variant="secondary" onClick={onDelete}>
            Delete
          </PillButton>
        )}
      </div>
    </form>
  );
}
