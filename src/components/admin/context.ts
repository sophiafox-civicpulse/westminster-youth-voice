import { createContext, useContext } from "react";
import type { AdminResult } from "@/lib/admin-types";

/** Calls an admin server function, adding the passkey from the session. */
export type AdminCall = <T>(
  fn: (opts: { data: never }) => Promise<AdminResult<T>>,
  data: Record<string, unknown>,
) => Promise<AdminResult<T>>;

export const AdminContext = createContext<{ call: AdminCall; passkey: string } | null>(null);

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminApp");
  return ctx;
}

export function errorText(result: { ok: false; code: string; message?: string }): string {
  if (result.message) return result.message;
  switch (result.code) {
    case "unauthorised":
      return "That passkey wasn't accepted.";
    case "rate-limited":
      return "Too many wrong attempts. Please wait 15 minutes and try again.";
    case "forbidden":
      return "This request was blocked. Reload the page and try again.";
    case "unavailable":
      return "The database isn't connected yet.";
    case "invalid":
      return "Some of the details weren't valid.";
    default:
      return "Something went wrong. Please try again.";
  }
}
