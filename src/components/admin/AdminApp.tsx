import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { adminVerify } from "@/lib/admin.functions";
import type { AdminResult } from "@/lib/admin-types";
import {
  ADMIN_IDLE_MS,
  clearAdminSession,
  loadAdminSession,
  saveAdminSession,
  touchAdminSession,
} from "@/lib/admin-session";
import { cn } from "@/lib/utils";
import { Field, FormStack, TextInput } from "../form/Field";
import { PillButton } from "../Pill";
import { AdminContext, errorText, type AdminCall } from "./context";
import { Inbox } from "./Inbox";
import { LatestUpdateEditor } from "./LatestUpdateEditor";
import { PartnersEditor } from "./PartnersEditor";
import { Subscribers } from "./Subscribers";

const TABS = [
  { id: "inbox", label: "Inbox" },
  { id: "subscribers", label: "Subscribers" },
  { id: "partners", label: "Partners" },
  { id: "update", label: "Latest update" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export function AdminApp() {
  const [passkey, setPasskey] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("inbox");

  useEffect(() => {
    setPasskey(loadAdminSession());
    setReady(true);
  }, []);

  const signOut = useCallback((message?: string) => {
    clearAdminSession();
    setPasskey(null);
    setNotice(message ?? null);
  }, []);

  // Idle timeout: check once a minute.
  useEffect(() => {
    if (!passkey) return;
    const timer = window.setInterval(() => {
      if (!loadAdminSession()) signOut("You were signed out after two hours of inactivity.");
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [passkey, signOut]);

  const call: AdminCall = useCallback(
    async (fn, data) => {
      if (!passkey || !loadAdminSession()) {
        signOut("Your session has ended. Please sign in again.");
        return { ok: false, code: "unauthorised" };
      }
      touchAdminSession();
      try {
        const invoke = fn as (opts: { data: unknown }) => ReturnType<typeof fn>;
        const result = await invoke({ data: { ...data, passkey } });
        if (!result.ok && (result.code === "unauthorised" || result.code === "rate-limited")) {
          signOut(errorText(result));
        }
        return result;
      } catch {
        return { ok: false, code: "error" };
      }
    },
    [passkey, signOut],
  );

  if (!ready) return null;
  if (!passkey) return <SignIn notice={notice} onSignedIn={setPasskey} />;

  return (
    <AdminContext.Provider value={{ call, passkey }}>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-navy pb-6">
        <nav aria-label="Admin sections">
          <ul className="flex flex-wrap gap-2">
            {TABS.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  aria-current={tab === t.id ? "page" : undefined}
                  onClick={() => setTab(t.id)}
                  className={cn("pill", tab === t.id ? "pill-primary" : "pill-secondary")}
                >
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className="text-link min-h-11" onClick={() => signOut()}>
          Sign out
        </button>
      </div>
      <div key={tab} className="pt-10 animate-in fade-in slide-in-from-bottom-1 duration-300">
        {tab === "inbox" && <Inbox />}
        {tab === "subscribers" && <Subscribers />}
        {tab === "partners" && <PartnersEditor />}
        {tab === "update" && <LatestUpdateEditor />}
      </div>
    </AdminContext.Provider>
  );
}

function SignIn({
  notice,
  onSignedIn,
}: {
  notice: string | null;
  onSignedIn: (passkey: string) => void;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!value) {
      setError("Enter the passkey.");
      input.current?.focus();
      return;
    }
    setBusy(true);
    setError(undefined);
    let result: AdminResult<true>;
    try {
      result = await adminVerify({ data: { passkey: value } });
    } catch {
      result = { ok: false, code: "error" };
    }
    setBusy(false);
    if (result.ok) {
      saveAdminSession(value);
      setValue("");
      onSignedIn(value);
    } else {
      setError(errorText(result));
      input.current?.focus();
    }
  }

  return (
    <div>
      {notice && (
        <p role="status" className="mb-6 max-w-[560px] border-l-4 border-navy pl-4">
          {notice}
        </p>
      )}
      <FormStack onSubmit={onSubmit} noValidate aria-busy={busy}>
        <Field id="admin-passkey" label="Passkey" required error={error}>
          {(describedBy, invalid) => (
            <TextInput
              ref={input}
              id="admin-passkey"
              type="password"
              autoComplete="off"
              spellCheck={false}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              describedBy={describedBy}
              invalid={invalid}
            />
          )}
        </Field>
        <div>
          <PillButton type="submit" disabled={busy} className="disabled:bg-navy">
            {busy ? "Checking…" : "Sign in"}
          </PillButton>
        </div>
      </FormStack>
      <p className="mt-6 text-sm text-navy">
        The session ends after {ADMIN_IDLE_MS / 3_600_000} hours without activity, or when you close
        this tab.
      </p>
    </div>
  );
}
