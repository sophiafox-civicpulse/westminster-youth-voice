import { useEffect, useState, type FormEvent } from "react";
import { adminGetUpdate, adminSaveUpdate } from "@/lib/admin.functions";
import { UPDATE_MAX } from "@/lib/admin-types";
import { Field, FormStack, TextArea, TextInput } from "../form/Field";
import { PillButton } from "../Pill";
import { errorText, useAdmin } from "./context";

export function LatestUpdateEditor() {
  const { call } = useAdmin();
  const [body, setBody] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [published, setPublished] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void call(adminGetUpdate, {}).then((result) => {
      if (!result.ok) return setError(errorText(result));
      if (result.data) {
        setBody(result.data.body);
        setDate(result.data.update_date);
        setPublished(result.data.published);
      }
    });
  }, [call]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    const result = await call(adminSaveUpdate, {
      update: { body, update_date: date, published },
    });
    setBusy(false);
    if (!result.ok) return setError(errorText(result));
    setStatus(
      result.data.published
        ? "Saved. The update is showing on Home."
        : "Saved. The update is hidden.",
    );
  }

  return (
    <section aria-labelledby="update-title">
      <h2 id="update-title" className="display text-[2.5rem]">
        Latest update
      </h2>
      <p className="mt-2 mb-8 text-sm text-navy">
        One short update, shown on Home only while it is published.
      </p>
      <FormStack onSubmit={onSubmit} noValidate aria-busy={busy}>
        <Field
          id="update-body"
          label="Update"
          required
          hint={`Up to ${UPDATE_MAX} characters.`}
          error={error}
        >
          {(describedBy, invalid) => (
            <>
              <TextArea
                id="update-body"
                maxLength={UPDATE_MAX}
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                describedBy={describedBy}
                invalid={invalid}
              />
              <p className="tabular text-right text-sm text-navy" aria-hidden="true">
                {body.length} / {UPDATE_MAX}
              </p>
            </>
          )}
        </Field>
        <Field id="update-date" label="Date" required>
          {(describedBy, invalid) => (
            <TextInput
              id="update-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              describedBy={describedBy}
              invalid={invalid}
            />
          )}
        </Field>
        <label className="flex min-h-11 items-center gap-3 font-semibold">
          <input
            type="checkbox"
            className="h-5 w-5 accent-[var(--navy)]"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
          />
          Published (show on Home)
        </label>
        <div>
          <PillButton type="submit" disabled={busy} className="disabled:bg-navy">
            {busy ? "Saving…" : "Save update"}
          </PillButton>
        </div>
        <p role="status" className="text-navy">
          {status}
        </p>
      </FormStack>
    </section>
  );
}
