"use client";

import { useState } from "react";
import {
  Archive,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  LayoutTemplate,
  Megaphone,
  Monitor,
  PauseCircle,
  PlayCircle,
  Plus,
  Smartphone,
  Tablet,
  Trash2,
  XCircle,
} from "lucide-react";
import {
  AdvertisementItem,
  AdPlacement,
  AdSectionSlot,
  DashboardAdOrientation,
  computeAdLifecycleStatus,
} from "@/lib/data/ad-helpers";

const PLACEMENT_OPTIONS: { value: AdPlacement; label: string }[] = [
  { value: "homepage", label: "Home Page" },
  { value: "dashboard", label: "Dashboards" },
  { value: "both", label: "Both (Home + Dashboards)" },
  { value: "auth_login", label: "Login Page (Left Poster)" },
  { value: "auth_signup", label: "Signup Page (Left Poster)" },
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

const REGION_OPTIONS = [
  { slug: "all", label: "All Regions (Global Override)" },
  { slug: "palghar-district", label: "Palghar District & Boisar" },
  { slug: "surat", label: "Surat" },
  { slug: "mumbai", label: "Mumbai" },
  { slug: "delhi", label: "Delhi NCR" },
  { slug: "faridabad", label: "Faridabad" },
  { slug: "north-goa", label: "North Goa" },
  { slug: "south-goa", label: "South Goa" },
];

const STATUS_BADGES: Record<string, string> = {
  live: "bg-emerald-50 text-[#10B981] border-emerald-200",
  scheduled: "bg-blue-50 text-[#4169E1] border-blue-200",
  pending: "bg-amber-50 text-[#F59E0B] border-amber-200",
  held: "bg-slate-100 text-slate-700 border-slate-300",
  rejected: "bg-red-50 text-[#EF4444] border-red-200",
  expired: "bg-rose-50 text-rose-700 border-rose-200",
  approved: "bg-teal-50 text-teal-700 border-teal-200",
};

export function SuperAdminAdsPanel({
  initialAds,
  initialOrientation,
  onNotice,
  onAdsChange,
}: {
  initialAds: AdvertisementItem[];
  initialOrientation: DashboardAdOrientation;
  onNotice: (n: { type: "ok" | "err"; text: string }) => void;
  onAdsChange?: (ads: AdvertisementItem[]) => void;
}) {
  const [ads, setAds] = useState<AdvertisementItem[]>(initialAds);
  const [orientation, setOrientation] =
    useState<DashboardAdOrientation>(initialOrientation);
  const [savingOrientation, setSavingOrientation] = useState(false);

  // Campaign creation form state
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [sponsorName, setSponsorName] = useState("");
  const [advertiserCategory, setAdvertiserCategory] = useState<
    "agent" | "broker" | "external"
  >("external");
  const [advertiserContact, setAdvertiserContact] = useState("");
  const [placement, setPlacement] = useState<AdPlacement>("homepage");
  const [sectionSlot, setSectionSlot] = useState<AdSectionSlot>("any");
  const [regionSlugs, setRegionSlugs] = useState<string[]>(["all"]);
  const [imageUrl, setImageUrl] = useState("/images/ads/ad-bank-offer.png");
  const [verticalImageUrl, setVerticalImageUrl] = useState(
    "/images/ads/ad-vertical-bank.png"
  );
  const [ctaText, setCtaText] = useState("Explore Offer");
  const [targetUrl, setTargetUrl] = useState("/properties");
  const [openInNewTab, setOpenInNewTab] = useState(false);
  const [startDate, setStartDate] = useState("2026-12-01");
  const [startTime, setStartTime] = useState("00:00");
  const [endDate, setEndDate] = useState("2027-06-30");
  const [endTime, setEndTime] = useState("23:59");
  const [recurrenceType, setRecurrenceType] = useState("monthly");
  const [priority, setPriority] = useState<"normal" | "high" | "premium">("normal");
  const [remarks, setRemarks] = useState("");
  const [publishImmediately, setPublishImmediately] = useState(true);
  const [tagsRaw, setTagsRaw] = useState("Bank Offer, Verified Partner");
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "tablet" | "mobile">(
    "desktop"
  );
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingVert, setUploadingVert] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function syncAds(next: AdvertisementItem[]) {
    setAds(next);
    onAdsChange?.(next);
  }

  function toggleRegionSlug(slug: string) {
    if (slug === "all") {
      setRegionSlugs(["all"]);
      return;
    }
    const withoutAll = regionSlugs.filter((r) => r !== "all");
    if (withoutAll.includes(slug)) {
      const next = withoutAll.filter((r) => r !== slug);
      setRegionSlugs(next.length > 0 ? next : ["all"]);
    } else {
      setRegionSlugs([...withoutAll, slug]);
    }
  }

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
        text: `Dashboard ads switched to ${next.toUpperCase()} display.`,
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
          advertiserCategory,
          advertiserContact,
          placement,
          sectionSlot,
          regionSlugs,
          imageUrl,
          verticalImageUrl: verticalImageUrl || imageUrl,
          ctaText,
          targetUrl,
          openInNewTab,
          startDate,
          startTime,
          endDate,
          endTime,
          recurrenceType,
          priority,
          remarks,
          publishImmediately,
          tags: tagsRaw
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          isFictionalDemo: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotice({ type: "err", text: json.error || "Could not create campaign." });
        return;
      }
      syncAds(json.advertisements || []);
      setTitle("");
      setSubtitle("");
      setSponsorName("");
      onNotice({
        type: "ok",
        text: publishImmediately
          ? "Campaign created, approved, and published."
          : "Campaign approved & saved (unpublished — publish manually when ready).",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function runLifecycleAction(
    ad: AdvertisementItem,
    action:
      | "approve"
      | "publish"
      | "unpublish"
      | "hold"
      | "resume"
      | "enable"
      | "disable"
      | "duplicate"
      | "archive"
  ) {
    const res = await fetch("/api/super-admin/advertisements", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, id: ad.id }),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotice({ type: "err", text: json.error || "Action failed." });
      return;
    }
    syncAds(json.advertisements || []);
    onNotice({
      type: "ok",
      text: `Action "${action.toUpperCase()}" applied to "${ad.title}".`,
    });
  }

  async function handleReject(ad: AdvertisementItem) {
    const reason = window.prompt(
      `Enter rejection reason for "${ad.title}":`,
      "Creative dimensions or landing URL do not meet policy."
    );
    if (!reason) return;
    const res = await fetch("/api/super-admin/advertisements", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reject", id: ad.id, reason }),
    });
    const json = await res.json();
    if (res.ok) {
      syncAds(json.advertisements || []);
      onNotice({ type: "ok", text: `Rejected "${ad.title}".` });
    }
  }

  async function handleDelete(ad: AdvertisementItem) {
    if (!window.confirm(`Permanently delete campaign "${ad.title}"?`)) return;
    const res = await fetch(
      `/api/super-admin/advertisements?id=${encodeURIComponent(ad.id)}`,
      { method: "DELETE" }
    );
    const json = await res.json();
    if (!res.ok) {
      onNotice({ type: "err", text: json.error || "Failed to delete ad." });
      return;
    }
    syncAds(json.advertisements || []);
    onNotice({ type: "ok", text: `Deleted campaign "${ad.title}".` });
  }

  function exportCsvReport() {
    const headers = [
      "Campaign Code",
      "Title",
      "Advertiser",
      "Category",
      "Regions",
      "Placement",
      "Lifecycle Status",
      "Impressions",
      "Clicks",
      "CTR %",
    ];
    const rows = ads.map((a) => {
      const status = computeAdLifecycleStatus(a);
      const ctr =
        a.impressions > 0 ? ((a.clicks / a.impressions) * 100).toFixed(2) : "0.00";
      return [
        a.campaignCode,
        `"${a.title.replace(/"/g, '""')}"`,
        `"${a.sponsorName.replace(/"/g, '""')}"`,
        a.advertiserCategory,
        `"${a.regionSlugs.join(", ")}"`,
        a.placement,
        status,
        a.impressions,
        a.clicks,
        ctr,
      ].join(",");
    });
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `advertisement-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const totalImpressions = ads.reduce((acc, a) => acc + a.impressions, 0);
  const totalClicks = ads.reduce((acc, a) => acc + a.clicks, 0);
  const avgCtr =
    totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : "0.00";
  const liveCount = ads.filter((a) => computeAdLifecycleStatus(a) === "live").length;
  const scheduledCount = ads.filter(
    (a) => computeAdLifecycleStatus(a) === "scheduled"
  ).length;
  const pendingCount = ads.filter(
    (a) => computeAdLifecycleStatus(a) === "pending"
  ).length;

  const visibleAds = ads.filter((a) => {
    const lifecycle = computeAdLifecycleStatus(a);
    if (statusFilter !== "all" && lifecycle !== statusFilter) return false;
    if (
      regionFilter !== "all" &&
      !a.regionSlugs.includes(regionFilter) &&
      !a.regionSlugs.includes("all")
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <div className="text-[11px] font-semibold uppercase text-slate-500">
            Total Campaigns
          </div>
          <div className="text-2xl font-extrabold text-[#101B33] mt-1">{ads.length}</div>
        </div>
        <div className="rounded-2xl bg-white border border-emerald-200 p-4 shadow-sm">
          <div className="text-[11px] font-semibold uppercase text-[#10B981]">
            Currently Live
          </div>
          <div className="text-2xl font-extrabold text-[#101B33] mt-1">{liveCount}</div>
        </div>
        <div className="rounded-2xl bg-white border border-blue-200 p-4 shadow-sm">
          <div className="text-[11px] font-semibold uppercase text-[#4169E1]">
            Scheduled Queue
          </div>
          <div className="text-2xl font-extrabold text-[#101B33] mt-1">{scheduledCount}</div>
        </div>
        <div className="rounded-2xl bg-white border border-amber-200 p-4 shadow-sm">
          <div className="text-[11px] font-semibold uppercase text-[#F59E0B]">
            Pending Approval
          </div>
          <div className="text-2xl font-extrabold text-[#101B33] mt-1">{pendingCount}</div>
        </div>
        <div className="rounded-2xl bg-[#101B33] text-white p-4 shadow-sm col-span-2 md:col-span-1">
          <div className="text-[11px] font-semibold uppercase text-[#FBBF24]">
            Overall CTR
          </div>
          <div className="text-2xl font-extrabold mt-1">{avgCtr}%</div>
          <div className="text-[10px] text-slate-300 mt-0.5">
            {totalClicks} clicks / {totalImpressions} views
          </div>
        </div>
      </div>

      {/* Dashboard Orientation Bar */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-[#101B33] flex items-center gap-2">
            <LayoutTemplate className="w-5 h-5 text-[#4169E1]" />
            User Dashboard Display Mode (Tenant / Owner / Broker)
          </h2>
          <p className="text-xs text-slate-500">
            Super Admin controls whether profile dashboards render approved ads horizontally
            or vertically.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 shrink-0">
          <button
            type="button"
            disabled={savingOrientation}
            onClick={() => handleOrientationChange("horizontal")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              orientation === "horizontal"
                ? "bg-[#4169E1] text-white shadow-sm"
                : "text-slate-600 hover:text-[#101B33]"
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
                ? "bg-[#4169E1] text-white shadow-sm"
                : "text-slate-600 hover:text-[#101B33]"
            }`}
          >
            Vertical Sidebar
          </button>
        </div>
      </div>

      {/* Enterprise Create Advertisement Studio + Multi-Device Preview */}
      <form
        onSubmit={handleCreateAd}
        className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-[#101B33] flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-[#4169E1]" />
            Create Enterprise Advertisement Campaign (IST Scheduling)
          </h3>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-[#4169E1] border border-blue-200">
            1920×600 Desktop · 1200×300 Dashboard · PNG / JPG / WebP / GIF
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-[#101B33] mb-1">
              Campaign Title *
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Palghar Zero-Deposit Rental Week"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-[#4169E1]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#101B33] mb-1">
              Advertiser / Sponsor Name *
            </label>
            <input
              required
              value={sponsorName}
              onChange={(e) => setSponsorName(e.target.value)}
              placeholder="e.g., FinTrust National Bank"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-[#4169E1]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#101B33] mb-1">
              Advertiser Category
            </label>
            <select
              value={advertiserCategory}
              onChange={(e) =>
                setAdvertiserCategory(
                  e.target.value as "agent" | "broker" | "external"
                )
              }
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            >
              <option value="external">External Bank / Brand</option>
              <option value="broker">Partner Broker</option>
              <option value="agent">Field Agent</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block font-semibold text-[#101B33] mb-1">
              Campaign Subtitle / Copy
            </label>
            <input
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Promotional copy for posters, dashboards, and accessible alt text"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#101B33] mb-1">
              Advertiser Contact Email / Phone
            </label>
            <input
              value={advertiserContact}
              onChange={(e) => setAdvertiserContact(e.target.value)}
              placeholder="partner@company.in"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#101B33] mb-1">
              Placement Surface
            </label>
            <select
              value={placement}
              onChange={(e) => setPlacement(e.target.value as AdPlacement)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            >
              {PLACEMENT_OPTIONS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-[#101B33] mb-1">
              Section Slot
            </label>
            <select
              value={sectionSlot}
              onChange={(e) => setSectionSlot(e.target.value as AdSectionSlot)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            >
              {SLOT_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-[#101B33] mb-1">
              Campaign Priority
            </label>
            <select
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as "normal" | "high" | "premium")
              }
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            >
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="premium">Premium (Top Slot)</option>
            </select>
          </div>

          {/* Regional Targeting Checkboxes */}
          <div className="md:col-span-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="font-semibold text-[#101B33]">
              Regional Visibility Targeting (e.g., Palghar-only, Surat-only, or All Regions):
            </div>
            <div className="flex flex-wrap gap-2">
              {REGION_OPTIONS.map((r) => {
                const selected = regionSlugs.includes(r.slug);
                return (
                  <button
                    key={r.slug}
                    type="button"
                    onClick={() => toggleRegionSlug(r.slug)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                      selected
                        ? "bg-[#4169E1] text-white border-[#4169E1]"
                        : "bg-white text-slate-700 border-slate-200 hover:border-[#4169E1]"
                    }`}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* IST Schedule Dates & Recurrence */}
          <div>
            <label className="block font-semibold text-[#101B33] mb-1">
              Start Date (IST)
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#101B33] mb-1">
              Start Time (Default 12:00 AM = 00:00)
            </label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#101B33] mb-1">
              Recurrence Cadence
            </label>
            <select
              value={recurrenceType}
              onChange={(e) => setRecurrenceType(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            >
              <option value="one_time">One-Time Campaign</option>
              <option value="fortnightly">Fortnightly (Every 15 Days)</option>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly (Every 3 Months)</option>
              <option value="half_yearly">Half-Yearly (Every 6 Months)</option>
              <option value="yearly">Yearly (Every 12 Months)</option>
              <option value="custom">Custom Recurring</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-[#101B33] mb-1">
              Expiry Date (IST)
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#101B33] mb-1">
              Expiry Time (IST)
            </label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#101B33] mb-1">
              Destination URL (Website / Social Link) *
            </label>
            <input
              required
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://... or /properties"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            />
          </div>

          {/* Primary & Vertical Uploads */}
          <div className="md:col-span-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <label className="block font-semibold text-[#101B33]">
              Desktop / Home / Poster Creative *
            </label>
            <div className="flex flex-wrap gap-2 items-center">
              <input
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="flex-1 min-w-[200px] h-9 px-3 rounded-lg border border-slate-200 bg-white font-mono text-[11px] outline-none"
              />
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-[#101B33] hover:border-[#4169E1] cursor-pointer">
                <ImagePlus className="w-3.5 h-3.5 text-[#4169E1]" />
                <span>{uploadingMain ? "Uploading..." : "Upload File"}</span>
                <input
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp,.gif,image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => handleUploadFile(e.target.files?.[0], "main")}
                />
              </label>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <label className="block font-semibold text-[#101B33]">
              Vertical Sidebar Creative
            </label>
            <div className="flex flex-wrap gap-2 items-center">
              <input
                value={verticalImageUrl}
                onChange={(e) => setVerticalImageUrl(e.target.value)}
                className="flex-1 min-w-[120px] h-9 px-3 rounded-lg border border-slate-200 bg-white font-mono text-[11px] outline-none"
              />
              <label className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold cursor-pointer">
                <ImagePlus className="w-3.5 h-3.5 text-[#4169E1]" />
                <span>{uploadingVert ? "..." : "Upload"}</span>
                <input
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp,.gif,image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => handleUploadFile(e.target.files?.[0], "vertical")}
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#101B33] mb-1">
              CTA Label
            </label>
            <input
              value={ctaText}
              onChange={(e) => setCtaText(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#101B33] mb-1">
              Tags (comma-separated)
            </label>
            <input
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#101B33] mb-1">
              Internal Super Admin Remarks
            </label>
            <input
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Contract # / review note"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            />
          </div>
        </div>

        {/* Desktop / Tablet / Mobile Live Preview Box */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#101B33]">
              Pre-Publish Device Preview
            </span>
            <div className="inline-flex p-1 rounded-lg bg-white border border-slate-200 gap-1">
              {[
                { id: "desktop" as const, label: "Desktop", icon: Monitor },
                { id: "tablet" as const, label: "Tablet", icon: Tablet },
                { id: "mobile" as const, label: "Mobile", icon: Smartphone },
              ].map((d) => {
                const Icon = d.icon;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setPreviewDevice(d.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                      previewDevice === d.id
                        ? "bg-[#4169E1] text-white"
                        : "text-slate-600"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{d.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`mx-auto rounded-xl overflow-hidden border border-slate-300 bg-white shadow-sm transition-all ${
              previewDevice === "desktop"
                ? "w-full"
                : previewDevice === "tablet"
                ? "max-w-lg"
                : "max-w-xs"
            }`}
          >
            <div className="px-3 py-1 bg-[#101B33] text-[10px] text-[#FBBF24] font-semibold flex justify-between">
              <span>{sponsorName || "Sponsor Preview"}</span>
              <span>{regionSlugs.join(", ")}</span>
            </div>
            <img
              src={imageUrl}
              alt="Campaign preview"
              className="w-full max-h-36 object-cover bg-slate-900"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-700">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={publishImmediately}
                onChange={(e) => setPublishImmediately(e.target.checked)}
                className="accent-[#4169E1]"
              />
              <span>Publish immediately after approval</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={openInNewTab}
                onChange={(e) => setOpenInNewTab(e.target.checked)}
                className="accent-[#4169E1]"
              />
              <span>Open destination link in new tab</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4169E1] hover:bg-[#3155C9] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            <span>{submitting ? "Saving..." : "Create Advertisement Campaign"}</span>
          </button>
        </div>
      </form>

      {/* Campaign Inventory & Independent Lifecycle Controls */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[#101B33]">
            Advertisement Approval Queue &amp; Lifecycle Controls ({visibleAds.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending Approval</option>
              <option value="live">Live</option>
              <option value="scheduled">Scheduled</option>
              <option value="approved">Approved (Unpublished)</option>
              <option value="held">Held / Archived</option>
              <option value="rejected">Rejected</option>
              <option value="expired">Expired</option>
            </select>
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
            >
              <option value="all">All Regions</option>
              {REGION_OPTIONS.filter((r) => r.slug !== "all").map((r) => (
                <option key={r.slug} value={r.slug}>
                  {r.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={exportCsvReport}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-[#101B33] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#4169E1]" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleAds.map((ad) => {
            const lifecycle = computeAdLifecycleStatus(ad);
            const ctr =
              ad.impressions > 0
                ? ((ad.clicks / ad.impressions) * 100).toFixed(2)
                : "0.00";
            return (
              <div
                key={ad.id}
                className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-[#101B33]">
                        {ad.campaignCode}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          STATUS_BADGES[lifecycle] || STATUS_BADGES.approved
                        }`}
                      >
                        {lifecycle}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-[#4169E1] text-[10px] font-semibold uppercase">
                        {ad.placement}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 text-[10px] font-semibold">
                        {ad.regionSlugs.join(", ")}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#101B33] truncate">
                      {ad.title}
                    </h4>
                    <p className="text-xs text-slate-500 truncate">
                      {ad.sponsorName} · {ad.advertiserCategory.toUpperCase()} ·{" "}
                      {ad.startDate} ({ad.startTime}) → {ad.endDate} ({ad.endTime}) IST
                    </p>
                  </div>
                </div>

                <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-900 max-h-28">
                  <img
                    src={ad.imageUrl}
                    alt={ad.title}
                    className="w-full h-28 object-cover"
                  />
                </div>

                {ad.rejectionReason && (
                  <div className="text-[11px] text-[#EF4444] bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg">
                    Rejection Reason: {ad.rejectionReason}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 pt-1">
                  <span>
                    Impressions: <b>{ad.impressions}</b> · Clicks: <b>{ad.clicks}</b> ·
                    CTR: <b>{ctr}%</b>
                  </span>
                  <span className="font-mono truncate max-w-[160px]">
                    {ad.targetUrl}
                  </span>
                </div>

                {/* Independent Status Controls */}
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-200 text-[11px]">
                  {ad.approvalStatus !== "approved" && (
                    <button
                      type="button"
                      onClick={() => runLifecycleAction(ad, "approve")}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-[#10B981] font-semibold border border-emerald-200 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </button>
                  )}
                  {!ad.isPublished ? (
                    <button
                      type="button"
                      onClick={() => runLifecycleAction(ad, "publish")}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-[#4169E1] font-semibold border border-blue-200 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Publish
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => runLifecycleAction(ad, "unpublish")}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white text-slate-700 font-semibold border border-slate-200 cursor-pointer"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      Unpublish
                    </button>
                  )}
                  {!ad.isHeld ? (
                    <button
                      type="button"
                      onClick={() => runLifecycleAction(ad, "hold")}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 font-semibold border border-amber-200 cursor-pointer"
                    >
                      <PauseCircle className="w-3.5 h-3.5" />
                      Hold
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => runLifecycleAction(ad, "resume")}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200 cursor-pointer"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      Resume
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      runLifecycleAction(ad, ad.isEnabled ? "disable" : "enable")
                    }
                    className="px-2.5 py-1 rounded-lg bg-white text-slate-700 font-semibold border border-slate-200 cursor-pointer"
                  >
                    {ad.isEnabled ? "Disable" : "Enable"}
                  </button>
                  <button
                    type="button"
                    onClick={() => runLifecycleAction(ad, "duplicate")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white text-slate-700 font-semibold border border-slate-200 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    Duplicate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReject(ad)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 text-[#EF4444] font-semibold border border-red-200 cursor-pointer"
                  >
                    <XCircle className="w-3 h-3" />
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => runLifecycleAction(ad, "archive")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white text-slate-600 font-semibold border border-slate-200 cursor-pointer"
                  >
                    <Archive className="w-3 h-3" />
                    Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(ad)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 text-[#EF4444] font-semibold border border-red-200 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
