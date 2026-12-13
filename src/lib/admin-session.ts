// The admin passkey lives in sessionStorage only: never in the URL, never in
// localStorage, never in a cookie. It is cleared after two hours without any
// admin activity, when the tab closes, and on "Sign out".

const KEY = "civic-pulse-admin-session";
export const ADMIN_IDLE_MS = 2 * 60 * 60 * 1000;

type Session = { passkey: string; lastActive: number };

function read(): Session | null {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Session>;
    if (typeof parsed.passkey !== "string" || typeof parsed.lastActive !== "number") return null;
    return { passkey: parsed.passkey, lastActive: parsed.lastActive };
  } catch {
    return null;
  }
}

export function loadAdminSession(): string | null {
  const session = read();
  if (!session) return null;
  if (Date.now() - session.lastActive > ADMIN_IDLE_MS) {
    clearAdminSession();
    return null;
  }
  return session.passkey;
}

export function saveAdminSession(passkey: string) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify({ passkey, lastActive: Date.now() }));
  } catch {
    // Storage unavailable: the session lasts only while the page is open.
  }
}

export function touchAdminSession() {
  const session = read();
  if (session) saveAdminSession(session.passkey);
}

export function clearAdminSession() {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
