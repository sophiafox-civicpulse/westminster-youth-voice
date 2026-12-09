import { createServerFn } from "@tanstack/react-start";
import type { LatestUpdate, PublicPartner } from "./admin-types";
import { getPublicClient, getServiceClient, logoUrl } from "./supabase.server";

// Public reads of published content. The anon client is used when available
// so the database's RLS policies decide what is visible; the explicit
// published = true filter is kept either way.

function readClient() {
  return getPublicClient() ?? getServiceClient();
}

export const getPublishedPartners = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicPartner[]> => {
    const db = readClient();
    if (!db) return [];
    const { data, error } = await db
      .from("partners")
      .select("id, name, logo_path, website_url, description")
      .eq("published", true)
      .order("sort_order")
      .order("name");
    if (error) {
      console.error("[civic-pulse] partners read failed:", error.message);
      return [];
    }
    return (data ?? []).map((p) => ({
      id: p.id as string,
      name: p.name as string,
      logoUrl: logoUrl(p.logo_path as string | null),
      website_url: p.website_url as string | null,
      description: p.description as string | null,
    }));
  },
);

export const getLatestUpdate = createServerFn({ method: "GET" }).handler(
  async (): Promise<LatestUpdate | null> => {
    const db = readClient();
    if (!db) return null;
    const { data, error } = await db
      .from("site_updates")
      .select("body, update_date, published")
      .eq("published", true)
      .maybeSingle();
    if (error) {
      console.error("[civic-pulse] latest update read failed:", error.message);
      return null;
    }
    return (data as LatestUpdate | null) ?? null;
  },
);
