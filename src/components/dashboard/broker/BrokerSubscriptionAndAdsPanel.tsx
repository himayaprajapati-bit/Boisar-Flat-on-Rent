"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, CreditCard, ImagePlus, Megaphone, Sparkles } from "lucide-react";
import { AdvertisementItem, computeAdLifecycleStatus } from "@/lib/data/ad-helpers";
import { formatINR } from "@/lib/utils";

export function BrokerSubscriptionAndAdsPanel() {
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState<Record<string, unknown>[]>([]);
  const [mySub, setMySub] = useState<Record<string, unknown> | null>(null);
  const [myPlan, setMyPlan] = useState<Record<string, unknown> | null>(null);
  const [myAds, setMyAds] = useState<AdvertisementItem[]>([]);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Ad submission state
  const [title, setTitle] = useState("");
  const [sponsorName, setSponsorName] = useState("");
  const [regionSlug, setRegionSlug] = useState("palghar-district");
  const [placement, setPlacement] = useState<"homepage" | "dashboard" | "both">(
    "both"
  );
  const [imageUrl, setImageUrl] = useState("/images/ads/ad-broker-partner.jpg");
  const [targetUrl, setTargetUrl] = useState("/properties");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch("/api/broker/ads-and-subscription")
      .then((r) => r.json())
      .then((json) => {
        setPlans(json.plans || []);
        setMySub(json.mySubscription || null);
        setMyPlan(json.myPlan || null);
        setMyAds(json.myAds || []);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/super-admin/advertisements/upload", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        setNotice({ type: "err", text: json.error || "Upload failed." });
        return;
      }
      setImageUrl(json.url);
      setNotice({ type: "ok", text: "Ad creative uploaded (max 2 MB enforced)." });
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmitAd(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/broker/ads-and-subscription", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        sponsorName,
        regionSlug,
        placement,
        imageUrl,
        targetUrl,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "err", text: json.error || "Could not submit advertisement." });
      return;
    }
    setMyAds(json.myAds || []);
    setTitle("");
    setSponsorName("");
    setNotice({
      type: "ok",
      text: `Campaign ${json.campaignCode} submitted to Super Admin Pending Approval queue.`,
    });
  }

  if (loading) {
    return <div className="card-surface p-6 text-xs text-slate-500">Loading subscription &amp; campaigns...</div>;
  }

  return (
    <div className="space-y-6">
      {notice && (
        <div
          className={`p-3.5 rounded-xl border text-xs ${
            notice.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-red-50 border-red-200 text-red-900"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Active Subscription Banner (Royal Purple Theme) */}
      <div className="rounded-2xl bg-gradient-to-r from-[#3B0764] via-[#5B21B6] to-[#7C3AED] text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-200">
            <Sparkles className="w-3.5 h-3.5" />
            Broker CRM Subscription Entitlement
          </div>
          <h2 className="text-xl font-extrabold">
            {myPlan ? String(myPlan.name) : "Starter Eligibility (No Active Plan)"}
          </h2>
          <p className="text-xs text-purple-100">
            {mySub
              ? `Invoice: ${String(mySub.invoice_number)} · Status: ${String(mySub.status).toUpperCase()} · Max Listings: ${String(myPlan?.max_active_listings ?? 15)} · Monthly Ads: ${String(myPlan?.max_monthly_ads ?? 1)}`
              : "Contact Super Admin to activate or upgrade a Starter, Professional, or Business plan."}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="px-3.5 py-2 rounded-xl bg-white/15 border border-white/20 font-semibold">
            Submitted Ads: {myAds.length} / 3 Limit
          </span>
        </div>
      </div>

      {/* Available Subscription Plans */}
      <div className="card-surface p-6 space-y-4">
        <h3 className="text-base font-bold text-[#10243E] flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-[#7C3AED]" />
          Available Broker Plans
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {plans.map((p) => (
            <div
              key={String(p.id)}
              className="rounded-xl border border-purple-200 bg-purple-50/30 p-4 space-y-2"
            >
              <div className="font-bold text-[#3B0764] text-sm">{String(p.name)}</div>
              <div className="text-lg font-extrabold text-[#7C3AED]">
                {formatINR(Number(p.price_inr))}{" "}
                <span className="text-[11px] font-medium text-slate-500">
                  / {String(p.duration_months)} mo (+{String(p.gst_percentage)}% GST)
                </span>
              </div>
              <div className="text-slate-600">
                Up to {String(p.max_active_listings)} listings ·{" "}
                {String(p.max_monthly_ads)} monthly ads
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Submit Advertisement to Pending Approval Queue */}
      <form onSubmit={handleSubmitAd} className="card-surface p-6 space-y-4">
        <h3 className="text-base font-bold text-[#10243E] flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-[#7C3AED]" />
          Submit Promotional Advertisement (Pending Super Admin Approval)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Campaign Title *"
            className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] outline-none"
          />
          <input
            required
            value={sponsorName}
            onChange={(e) => setSponsorName(e.target.value)}
            placeholder="Agency / Advertiser Name *"
            className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] outline-none"
          />
          <select
            value={regionSlug}
            onChange={(e) => setRegionSlug(e.target.value)}
            className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] outline-none"
          >
            <option value="palghar-district">Palghar District</option>
            <option value="surat">Surat</option>
            <option value="mumbai">Mumbai</option>
            <option value="delhi">Delhi NCR</option>
            <option value="faridabad">Faridabad</option>
          </select>
          <select
            value={placement}
            onChange={(e) =>
              setPlacement(e.target.value as "homepage" | "dashboard" | "both")
            }
            className="h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] outline-none"
          >
            <option value="both">Home Page &amp; Dashboards</option>
            <option value="homepage">Home Page Only</option>
            <option value="dashboard">Dashboards Only</option>
          </select>
          <div className="md:col-span-2 flex flex-wrap gap-2 items-center">
            <input
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="flex-1 min-w-[200px] h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] font-mono text-[11px] outline-none"
            />
            <label className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-purple-200 bg-purple-50 text-[#5B21B6] font-semibold cursor-pointer">
              <ImagePlus className="w-4 h-4" />
              <span>{uploading ? "Uploading..." : "Upload Creative (Max 2MB)"}</span>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => handleUpload(e.target.files?.[0])}
              />
            </label>
          </div>
          <input
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="Destination URL"
            className="md:col-span-2 h-10 px-3 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] outline-none"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
        >
          Submit Campaign for Approval
        </button>
      </form>

      {/* Submitted Campaigns Status */}
      <div className="card-surface p-6 space-y-3">
        <h3 className="text-base font-bold text-[#10243E]">
          My Advertisement Campaigns ({myAds.length})
        </h3>
        {myAds.length === 0 ? (
          <p className="text-xs text-slate-500">No advertisements submitted yet.</p>
        ) : (
          <div className="space-y-2">
            {myAds.map((a) => {
              const st = computeAdLifecycleStatus(a);
              const ctr =
                a.impressions > 0 ? ((a.clicks / a.impressions) * 100).toFixed(2) : "0.00";
              return (
                <div
                  key={a.id}
                  className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#10243E]">
                      {a.campaignCode}: {a.title}
                    </div>
                    <div className="text-slate-500">
                      Regions: {a.regionSlugs.join(", ")} · {a.impressions} views ·{" "}
                      {a.clicks} clicks ({ctr}% CTR)
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-purple-200 text-[#5B21B6] font-bold uppercase text-[10px]">
                    <CheckCircle2 className="w-3 h-3" />
                    {st}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
