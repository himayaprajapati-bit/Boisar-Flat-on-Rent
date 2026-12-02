"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  LayoutTemplate,
  Megaphone,
  Plus,
  Trash2,
} from "lucide-react";
import {
  AdvertisementItem,
  AdPlacement,
  AdSectionSlot,
  DashboardAdOrientation,
} from "@/lib/data/ad-helpers";

const PLACEMENT_OPTIONS: { value: AdPlacement; label: string }[] = [
  { value: "homepage", label: "Homepage Sections" },
  { value: "auth_login", label: "Login Page (Left Poster)" },
  { value: "auth_signup", label: "Signup Page (Left Poster)" },
  { value: "dashboard", label: "User Dashboards (Owner/Tenant/Broker)" },
  { value: "all", label: "All Placements" },
];

const SLOT_OPTIONS: { value: AdSectionSlot; label: string }[] = [
  { value: "any", label: "Rotating / General Slot" },
  { value: "before_locations", label: "Before Location Selector" },
  { value: "before_categories", label: "Before Property Sectors" },
  { value: "before_featured", label: "Before Featured Properties" },
  { value: "before_recent", label: "Before Recently Added" },
  { value: "before_corridors", label: "Before Active Corridors" },
  { value: "before_residential", label: "Before Residential Segment" },
  { value: "before_commercial", label: "Before Commercial Segment" },
  { value: "before_offers", label: "Before Zero-Brokerage Offers" },
  { value: "before_how_it_works", label: "Before How It Works" },
  { value: "before_testimonials", label: "Before Testimonials" },
  { value: "before_blogs", label: "Before Blogs" },
];

export function SuperAdminAdsPanel({
  initialAds,
  initialOrientation,
  onNotice,
}: {
  initialAds: AdvertisementItem[];
  initialOrientation: DashboardAdOrientation;
  onNotice: (n: { type: "ok" | "err"; text: string }) => void;
}) {
  const [ads, setAds] = useState<AdvertisementItem[]>(initialAds);
  const [orientation, setOrientation] =
    useState<DashboardAdOrientation>(initialOrientation);
  const [savingOrientation, setSavingOrientation] = useState(false);

  // Create form
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [sponsorName, setSponsorName] = useState("");
  const [placement, setPlacement] = useState<AdPlacement>("homepage");
  const [sectionSlot, setSectionSlot] = useState<AdSectionSlot>("any");
  const [imageUrl, setImageUrl] = useState("/images/ads/ad-bank-offer.png");
  const [verticalImageUrl, setVerticalImageUrl] = useState(
    "/images/ads/ad-vertical-bank.png"
  );
  const [ctaText, setCtaText] = useState("Explore Offer");
  const [targetUrl, setTargetUrl] = useState("/properties");
  const [tagsRaw, setTagsRaw] = useState("Bank Offer, Verified Partner");
  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingVert, setUploadingVert] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleOrientationChange(next: DashboardAdOrientation) {
    setSavingOrientation(true);
    try {
      const res = await fetch("/api/super-admin/advertisements", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "set_dashboard_orientation",
          orientation: next,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotice({
          type: "err",
          text: json.error || "Could not update dashboard ad orientation.",
        });
        return;
      }
      setOrientation(next);
      onNotice({
        type: "ok",
        text: `Owner, Tenant & Broker dashboard ads switched to ${next.toUpperCase()} layout.`,
      });
    } finally {
      setSavingOrientation(false);
    }
  }

  async function handleUploadFile(
    file: File | undefined,
    target: "main" | "vertical"
  ) {
    if (!file) return;
    if (target === "main") setUploadingMain(true);
    else setUploadingVert(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/super-admin/advertisements/upload", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        onNotice({ type: "err", text: json.error || "Upload failed." });
        return;
      }
      if (target === "main") setImageUrl(json.url);
      else setVerticalImageUrl(json.url);
      onNotice({
        type: "ok",
        text: `Uploaded ${String(json.format || "image").toUpperCase()} creative cleanly.`,
      });
    } finally {
      if (target === "main") setUploadingMain(false);
      else setUploadingVert(false);
    }
  }

  async function handleCreateAd(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/super-admin/advertisements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subtitle,
          sponsorName,
          placement,
          sectionSlot,
          imageUrl,
          verticalImageUrl: verticalImageUrl || imageUrl,
          ctaText,
          targetUrl,
          tags: tagsRaw
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          isFictionalDemo: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotice({ type: "err", text: json.error || "Could not create ad." });
        return;
      }
      setAds(json.advertisements || []);
      setTitle("");
      setSubtitle("");
      setSponsorName("");
      onNotice({
        type: "ok",
        text: "New advertisement published and live across selected placements.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleActive(ad: AdvertisementItem) {
    const res = await fetch("/api/super-admin/advertisements", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggle_active",
        id: ad.id,
        isActive: !ad.isActive,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotice({ type: "err", text: json.error || "Failed to update ad state." });
      return;
    }
    setAds(json.advertisements || []);
    onNotice({
      type: "ok",
      text: `Advertisement "${ad.title}" ${!ad.isActive ? "activated" : "paused"}.`,
    });
  }

  async function handleDelete(ad: AdvertisementItem) {
    const res = await fetch(
      `/api/super-admin/advertisements?id=${encodeURIComponent(ad.id)}`,
      { method: "DELETE" }
    );
    const json = await res.json();
    if (!res.ok) {
      onNotice({ type: "err", text: json.error || "Failed to delete ad." });
      return;
    }
    setAds(json.advertisements || []);
    onNotice({ type: "ok", text: `Deleted advertisement "${ad.title}".` });
  }

  return (
    <div className="space-y-6">
      {/* Dashboard Ad Orientation Control */}
      <div className="card-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-bold text-[#10243E] flex items-center gap-2">
            <LayoutTemplate className="w-5 h-5 text-[#2563EB]" />
            User Dashboard Advertisement Layout (Owner / Tenant / Broker)
          </h2>
          <p className="text-xs text-[#5B6B82]">
            Decide whether Partner &amp; Bank ads display as a Horizontal Banner
            or a Vertical Sidebar card inside user Personal Profile dashboards.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] shrink-0">
          <button
            type="button"
            disabled={savingOrientation}
            onClick={() => handleOrientationChange("horizontal")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              orientation === "horizontal"
                ? "bg-[#2563EB] text-white shadow-sm"
                : "text-[#5B6B82] hover:text-[#10243E]"
            }`}
          >
            Horizontal Banner
          </button>
          <button
            type="button"
            disabled={savingOrientation}
            onClick={() => handleOrientationChange("vertical")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              orientation === "vertical"
                ? "bg-[#2563EB] text-white shadow-sm"
                : "text-[#5B6B82] hover:text-[#10243E]"
            }`}
          >
            Vertical Sidebar
          </button>
        </div>
      </div>

      {/* Create / Upload Ad Form */}
      <form onSubmit={handleCreateAd} className="card-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-[#10243E] flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-[#2563EB]" />
            Create / Upload Advertisement (PNG, JPEG, WEBP, GIF)
          </h3>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            Supports Animated GIFs &amp; Posters
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-[#10243E] mb-1">
              Campaign Headline *
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Zero-Deposit Rental Offer by AxisGate Bank"
              className="w-full h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#10243E] mb-1">
              Sponsor / Advertiser Name *
            </label>
            <input
              required
              value={sponsorName}
              onChange={(e) => setSponsorName(e.target.value)}
              placeholder="e.g., FinTrust Bank (Fictional Partner)"
              className="w-full h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block font-semibold text-[#10243E] mb-1">
              Subtitle / Description
            </label>
            <input
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Short promotional copy shown on posters or accessible captions"
              className="w-full h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#10243E] mb-1">
              Target Placement
            </label>
            <select
              value={placement}
              onChange={(e) => setPlacement(e.target.value as AdPlacement)}
              className="w-full h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] outline-none"
            >
              {PLACEMENT_OPTIONS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-[#10243E] mb-1">
              Homepage Section Slot
            </label>
            <select
              value={sectionSlot}
              onChange={(e) => setSectionSlot(e.target.value as AdSectionSlot)}
              className="w-full h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] outline-none"
            >
              {SLOT_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {/* Primary / Horizontal / Poster Image */}
          <div className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] space-y-2">
            <label className="block font-semibold text-[#10243E]">
              Primary Creative / Auth Poster (PNG, JPEG, WEBP, GIF) *
            </label>
            <input
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#DCE5F2] bg-white font-mono text-[11px] outline-none"
            />
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#DCE5F2] text-[11px] font-semibold text-[#10243E] hover:border-[#2563EB] cursor-pointer">
              <ImagePlus className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>{uploadingMain ? "Uploading..." : "Upload File (.png/.jpg/.webp/.gif)"}</span>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.gif,image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(e) => handleUploadFile(e.target.files?.[0], "main")}
              />
            </label>
          </div>

          {/* Optional Vertical Creative for Dashboards */}
          <div className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#DCE5F2] space-y-2">
            <label className="block font-semibold text-[#10243E]">
              Vertical Sidebar Creative (Optional for Vertical Dashboard Ads)
            </label>
            <input
              value={verticalImageUrl}
              onChange={(e) => setVerticalImageUrl(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#DCE5F2] bg-white font-mono text-[11px] outline-none"
            />
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#DCE5F2] text-[11px] font-semibold text-[#10243E] hover:border-[#2563EB] cursor-pointer">
              <ImagePlus className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>{uploadingVert ? "Uploading..." : "Upload Vertical File"}</span>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.gif,image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(e) => handleUploadFile(e.target.files?.[0], "vertical")}
              />
            </label>
          </div>

          <div>
            <label className="block font-semibold text-[#10243E] mb-1">
              CTA Button Text
            </label>
            <input
              value={ctaText}
              onChange={(e) => setCtaText(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#10243E] mb-1">
              Target URL
            </label>
            <input
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block font-semibold text-[#10243E] mb-1">
              Poster Hashtags (comma-separated, used on Login/Signup split posters)
            </label>
            <input
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
        >
          <Plus className="w-4 h-4" />
          <span>{submitting ? "Publishing..." : "Publish Advertisement"}</span>
        </button>
      </form>

      {/* Active & Paused Ads Directory */}
      <div className="card-surface p-6 space-y-4">
        <h3 className="text-base font-bold text-[#10243E]">
          Managed Advertisements &amp; Posters ({ads.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ads.map((ad) => (
            <div
              key={ad.id}
              className={`rounded-2xl border p-4 space-y-3 ${
                ad.isActive
                  ? "bg-white border-[#DCE5F2]"
                  : "bg-slate-50 border-slate-200 opacity-75"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#2563EB] font-semibold text-[10px] uppercase">
                      {ad.placement}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 font-semibold text-[10px] uppercase">
                      {ad.mediaFormat}
                    </span>
                    {ad.sectionSlot !== "any" && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[#5B6B82] font-mono text-[10px]">
                        {ad.sectionSlot}
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-[#10243E] mt-1.5">
                    {ad.title}
                  </h4>
                  <p className="text-xs text-[#5B6B82]">{ad.sponsorName}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(ad)}
                    title={ad.isActive ? "Pause advertisement" : "Activate advertisement"}
                    className="p-2 rounded-lg border border-[#DCE5F2] hover:bg-[#F7F9FC] text-[#10243E] cursor-pointer"
                  >
                    {ad.isActive ? (
                      <Eye className="w-4 h-4 text-[#16A36A]" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(ad)}
                    title="Delete advertisement"
                    className="p-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="rounded-xl overflow-hidden border border-[#E6ECF5] bg-[#10243E]/5 max-h-36 flex items-center justify-center">
                <img
                  src={ad.imageUrl}
                  alt={ad.title}
                  className="w-full h-32 object-cover"
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#5B6B82]">
                <span className="inline-flex items-center gap-1 font-medium">
                  <CheckCircle2
                    className={`w-3.5 h-3.5 ${
                      ad.isActive ? "text-[#16A36A]" : "text-slate-400"
                    }`}
                  />
                  {ad.isActive ? "Live on site" : "Paused"}
                </span>
                <span className="truncate max-w-[180px] font-mono">
                  {ad.targetUrl}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
