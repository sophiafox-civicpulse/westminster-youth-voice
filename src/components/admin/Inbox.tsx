import { useCallback, useEffect, useState } from "react";
import {
  adminDeleteMessage,
  adminExportMessages,
  adminListMessages,
  adminSetMessageStatus,
} from "@/lib/admin.functions";
import type { ContactMessage } from "@/lib/admin-types";
import { SENDER_TYPES } from "@/lib/contact-schema";
import { cn } from "@/lib/utils";
import { PillButton } from "../Pill";
import { errorText, useAdmin } from "./context";

type Filter = "all" | "new" | "handled";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "new", label: "New" },
  { id: "handled", label: "Handled" },
  { id: "all", label: "All" },
];

const senderLabel = (value: string) => SENDER_TYPES.find((s) => s.value === value)?.label ?? value;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

export function Inbox() {
  const { call } = useAdmin();
  const [filter, setFilter] = useState<Filter>("new");
  const [messages, setMessages] = useState<ContactMessage[] | null>(null);
  const [status, setStatus] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    const result = await call(adminListMessages, { status: filter });
    if (result.ok) {
      setMessages(result.data);
      setStatus(`${result.data.length} message${result.data.length === 1 ? "" : "s"} shown.`);
    } else setError(errorText(result));
  }, [call, filter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function setHandled(message: ContactMessage, handled: boolean) {
    const result = await call(adminSetMessageStatus, {
      id: message.id,
      status: handled ? "handled" : "new",
    });
    if (!result.ok) return setError(errorText(result));
    setStatus(`Message from ${message.name} marked as ${handled ? "handled" : "new"}.`);
    void load();
  }

  async function remove(message: ContactMessage) {
    if (!window.confirm(`Delete the message from ${message.name}? This can't be undone.`)) return;
    const result = await call(adminDeleteMessage, { id: message.id });
    if (!result.ok) return setError(errorText(result));
    setStatus(`Message from ${message.name} deleted.`);
    void load();
  }

  async function exportCsv() {
    const result = await call(adminExportMessages, { status: filter });
    if (!result.ok) return setError(errorText(result));
    const blob = new Blob([`\uFEFF${result.data}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `civic-pulse-messages-${filter}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus("CSV downloaded.");
  }

  return (
    <section aria-labelledby="inbox-title">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 id="inbox-title" className="display text-[2.5rem]">
            Inbox
          </h2>
          <p className="mt-2 text-sm text-navy">
            Newest first. Messages are deleted automatically after 12 months.
          </p>
        </div>
        <PillButton type="button" variant="secondary" onClick={exportCsv}>
          Export CSV
        </PillButton>
      </div>

      <div role="group" aria-label="Filter messages" className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={cn("pill", filter === f.id ? "pill-primary" : "pill-secondary")}
          >
            {f.label}
          </button>
        ))}
      </div>

      <p role="status" className="sr-only">
        {status}
      </p>
      {error && (
        <p role="alert" className="mt-6 font-semibold text-orange-deep">
          {error}
        </p>
      )}

      {messages && messages.length === 0 && (
        <p className="mt-8 border-t border-dashed border-navy pt-5 text-navy">No messages here.</p>
      )}

      <ul role="list" className="mt-8 flex flex-col gap-6">
        {messages?.map((m) => (
          <li key={m.id} className="border border-navy bg-white p-6">
            <article aria-labelledby={`msg-${m.id}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 id={`msg-${m.id}`} className="font-sans text-lg font-semibold text-navy">
                  {m.name}
                  {m.organisation && <span className="font-normal"> · {m.organisation}</span>}
                  {m.role && <span className="font-normal"> · {m.role}</span>}
                </h3>
                <p className="label tabular text-orange-deep">
                  {m.status === "handled" ? "Handled" : "New"}
                </p>
              </div>
              <p className="mt-1 text-sm tabular text-navy">
                <time dateTime={m.created_at}>{formatDate(m.created_at)}</time> ·{" "}
                {senderLabel(m.sender_type)} ·{" "}
                <a href={`mailto:${m.email}`} className="text-link">
                  {m.email}
                </a>
              </p>
              <p className="mt-4 whitespace-pre-wrap break-words">{m.message}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <PillButton
                  type="button"
                  variant="secondary"
                  onClick={() => setHandled(m, m.status !== "handled")}
                >
                  {m.status === "handled" ? "Mark as new" : "Mark as handled"}
                </PillButton>
                <PillButton type="button" variant="secondary" onClick={() => remove(m)}>
                  Delete
                </PillButton>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
