import { useCallback, useEffect, useState } from "react";
import {
  adminDeleteSubscriber,
  adminExportSubscribers,
  adminListSubscribers,
} from "@/lib/admin.functions";
import type { Subscriber, SubscriberList } from "@/lib/admin-types";
import { site } from "@/data/site";
import { TextInput } from "../form/Field";
import { PillButton } from "../Pill";
import { errorText, useAdmin } from "./context";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

const plural = (n: number) => `${n} ${n === 1 ? "address" : "addresses"}`;

/**
 * The email-updates list: find, export and remove addresses. Opening it also
 * removes anyone who unsubscribed in Resend. Copying addresses into BCC is
 * offered only when Resend isn't connected, because a hand-sent email would
 * skip Resend's unsubscribe list.
 */
export function Subscribers() {
  const { call } = useAdmin();
  const [list, setList] = useState<SubscriberList | null>(null);
  const subscribers = list?.subscribers ?? null;
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    const result = await call(adminListSubscribers, {});
    if (result.ok) setList(result.data);
    else setError(errorText(result));
  }, [call]);

  useEffect(() => {
    void load();
  }, [load]);

  const needle = query.trim().toLowerCase();
  const shown = subscribers?.filter((s) => s.email.toLowerCase().includes(needle)) ?? null;

  async function copyAll() {
    setError(null);
    if (!subscribers?.length) return setStatus("There are no addresses to copy yet.");
    try {
      await navigator.clipboard.writeText(subscribers.map((s) => s.email).join(", "));
      setStatus(`${plural(subscribers.length)} copied. Paste them into BCC.`);
    } catch {
      setError("This browser didn't allow copying. Use Export CSV instead.");
    }
  }

  async function exportCsv() {
    const result = await call(adminExportSubscribers, {});
    if (!result.ok) return setError(errorText(result));
    const blob = new Blob([`\uFEFF${result.data}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `civic-pulse-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus("CSV downloaded.");
  }

  async function remove(subscriber: Subscriber) {
    if (!window.confirm(`Remove ${subscriber.email} from the list? This can't be undone.`)) return;
    const result = await call(adminDeleteSubscriber, { id: subscriber.id });
    if (!result.ok) return setError(errorText(result));
    if (result.data.resendFailed) {
      setStatus(
        `${subscriber.email} removed here, but not in Resend. Delete them in Resend → Contacts too.`,
      );
    } else {
      setStatus(`${subscriber.email} removed.`);
    }
    void load();
  }

  return (
    <section aria-labelledby="subscribers-title">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 id="subscribers-title" className="display text-[2.5rem]">
            Subscribers
          </h2>
          <p className="mt-2 text-sm text-navy">
            {subscribers ? `${plural(subscribers.length)} on the list. ` : ""}Newest first. Everyone
            here confirmed they're 18 or over.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {list?.mailingList === "off" && (
            <PillButton type="button" variant="secondary" onClick={copyAll}>
              Copy all addresses
            </PillButton>
          )}
          <PillButton type="button" variant="secondary" onClick={exportCsv}>
            Export CSV
          </PillButton>
        </div>
      </div>

      {list && (
        <div className="mt-6 max-w-[68ch] space-y-2 border-l-4 border-orange pl-4">
          <SendingAdvice list={list} />
        </div>
      )}

      <div className="mt-8 flex max-w-[560px] flex-col gap-2">
        <label htmlFor="subscribers-find" className="text-sm font-semibold text-ink">
          Find an address
        </label>
        <TextInput
          id="subscribers-find"
          type="search"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          describedBy={undefined}
          invalid={false}
        />
      </div>

      <p role="status" className="mt-4 min-h-[1.6em] text-sm font-semibold text-navy">
        {status}
      </p>
      {error && (
        <p role="alert" className="mt-2 font-semibold text-orange-deep">
          {error}
        </p>
      )}

      {shown && shown.length === 0 && (
        <p className="mt-6 border-t border-dashed border-navy pt-5 text-navy">
          {subscribers?.length ? "No addresses match." : "No one has signed up yet."}
        </p>
      )}

      {shown && shown.length > 0 && (
        <ul role="list" className="mt-6 border-t border-navy">
          {shown.map((s) => (
            <li
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-navy py-3"
            >
              <div className="min-w-0">
                <a href={`mailto:${s.email}`} className="text-link break-all">
                  {s.email}
                </a>
                <p className="text-sm tabular text-navy">
                  Signed up <time dateTime={s.created_at}>{formatDate(s.created_at)}</time>
                </p>
              </div>
              <PillButton type="button" variant="secondary" onClick={() => remove(s)}>
                Remove
                <span className="sr-only"> {s.email}</span>
              </PillButton>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function SendingAdvice({ list }: { list: SubscriberList }) {
  if (list.mailingList === "off") {
    return (
      <p>
        Send updates from {site.contactEmail} and paste the addresses into <strong>BCC</strong>,
        never To or Cc, so subscribers can't see each other's addresses. If someone asks to
        unsubscribe, remove them here.
      </p>
    );
  }
  if (list.mailingList === "failed") {
    return (
      <p>
        <strong>Resend couldn't be checked,</strong> so this list may include people who have
        unsubscribed. Don't email these addresses by hand. Try again later; if it keeps happening,
        check that the Resend key has Full access.
      </p>
    );
  }
  return (
    <>
      <p>
        Send updates from <strong>Resend → Broadcasts</strong>, not from your own inbox, so anyone
        who has unsubscribed is left out. If someone asks you to unsubscribe them, remove them here
        and they're removed from Resend too.
      </p>
      {list.removed > 0 && (
        <p>{plural(list.removed)} unsubscribed in Resend and just removed from this list.</p>
      )}
      {list.missing > 0 && (
        <p>
          Not in Resend yet: {plural(list.missing)}. To include them in broadcasts, export the CSV
          and import it in Resend → Contacts.
        </p>
      )}
    </>
  );
}
