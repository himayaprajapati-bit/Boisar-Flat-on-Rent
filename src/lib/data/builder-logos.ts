import { createPublicClient } from "@/lib/local-db/server";

export interface BuilderLogoItem {
  id: string;
  name: string;
  tagline: string;
  region: string;
  imageUrl: string;
  isEnabled: boolean;
  isHeld: boolean;
  sortOrder: number;
  updatedAt: string;
}

function mapRowToBuilderLogo(row: Record<string, unknown>): BuilderLogoItem {
  return {
    id: String(row.id),
    name: String(row.name || "Builder Partner"),
    tagline: String(row.tagline || ""),
    region: String(row.region || "India"),
    imageUrl: String(row.image_url || "/images/builders/tata-housing.png"),
    isEnabled: row.is_enabled !== false,
    isHeld: Boolean(row.is_held),
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

export async function loadAllBuilderLogos(): Promise<BuilderLogoItem[]> {
  try {
    const db = createPublicClient();
    const { data, error } = await db
      .from("builder_logos")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return (data as Record<string, unknown>[]).map(mapRowToBuilderLogo);
  } catch {
    return [];
  }
}

export async function loadVisibleBuilderLogos(): Promise<BuilderLogoItem[]> {
  const all = await loadAllBuilderLogos();
  return all.filter((b) => b.isEnabled && !b.isHeld);
}
