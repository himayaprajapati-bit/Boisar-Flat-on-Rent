import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getLocalDb, persistLocalDb } from "@/lib/local-db/store";
import { checkRateLimit } from "@/lib/security/rate-limit";

function sanitizeSafeTargetUrl(targetUrl: string, requestUrl: string): URL {
  const trimmed = (targetUrl || "/properties").trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return new URL(trimmed, requestUrl);
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed;
    }
  } catch {
    // Fallback below
  }
  return new URL("/properties", requestUrl);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const adId = searchParams.get("id");
  const placement = searchParams.get("placement") || "homepage";
  const regionSlug = searchParams.get("region") || "all";
  const deviceType = searchParams.get("device") || "desktop";

  const db = getLocalDb();
  const adRow = adId
    ? db.advertisements.find((a) => String(a.id) === adId)
    : undefined;

  const targetUrl = adRow
    ? String(adRow.target_url || "/properties")
    : searchParams.get("to") || "/properties";

  if (adRow) {
    adRow.clicks = Number(adRow.clicks ?? 0) + 1;
    adRow.updated_at = new Date().toISOString();
    if (Array.isArray(db.advertisement_events)) {
      db.advertisement_events.unshift({
        id: crypto.randomUUID(),
        advertisement_id: adRow.id,
        event_type: "click",
        region_slug: regionSlug,
        placement,
        device_type: deviceType,
        created_at: new Date().toISOString(),
      });
    }
    persistLocalDb();
  }

  return NextResponse.redirect(sanitizeSafeTargetUrl(targetUrl, request.url));
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      adId?: string;
      placement?: string;
      regionSlug?: string;
      deviceType?: string;
    };
    if (!body.adId) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    // Deduplicate rapid refresh bursts per adId within 15 seconds
    const ip = request.headers.get("x-forwarded-for") || "local-client";
    const rl = checkRateLimit(`ad-imp:${ip}:${body.adId}`, 1, 15_000);
    if (!rl.allowed) {
      return NextResponse.json({ ok: true, counted: false });
    }

    const db = getLocalDb();
    const adRow = db.advertisements.find((a) => String(a.id) === body.adId);
    if (!adRow) {
      return NextResponse.json({ ok: false }, { status: 404 });
    }

    adRow.impressions = Number(adRow.impressions ?? 0) + 1;
    adRow.unique_reach = Number(adRow.unique_reach ?? 0) + 1;
    if (Array.isArray(db.advertisement_events)) {
      db.advertisement_events.unshift({
        id: crypto.randomUUID(),
        advertisement_id: adRow.id,
        event_type: "impression",
        region_slug: body.regionSlug || "all",
        placement: body.placement || "homepage",
        device_type: body.deviceType || "desktop",
        created_at: new Date().toISOString(),
      });
      if (db.advertisement_events.length > 1000) {
        db.advertisement_events.length = 1000;
      }
    }
    persistLocalDb();

    return NextResponse.json({ ok: true, counted: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
