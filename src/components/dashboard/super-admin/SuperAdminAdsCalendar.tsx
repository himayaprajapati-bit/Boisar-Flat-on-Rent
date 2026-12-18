"use client";

import { useState } from "react";
import { CalendarDays, Clock } from "lucide-react";
import {
  AdvertisementItem,
  computeAdLifecycleStatus,
} from "@/lib/data/ad-helpers";

const COLOR_MAP: Record<string, string> = {
  live: "bg-emerald-100 text-emerald-900 border-emerald-300",
  scheduled: "bg-blue-100 text-blue-900 border-blue-300",
  pending: "bg-amber-100 text-amber-900 border-amber-300",
  held: "bg-slate-200 text-slate-800 border-slate-300",
  rejected: "bg-red-100 text-red-900 border-red-300",
  expired: "bg-rose-100 text-rose-900 border-rose-300",
  approved: "bg-teal-100 text-teal-900 border-teal-300",
};

export function SuperAdminAdsCalendar({ ads }: { ads: AdvertisementItem[] }) {
  const [viewMode, setViewMode] = useState<"monthly" | "weekly" | "queue">("monthly");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const today = new Date();
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth();
  const monthLabel = today.toLocaleString("en-IN", {
    month: "long",
    year: "numeric",
  });
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  const filtered = ads.filter((a) => {
    const st = computeAdLifecycleStatus(a);
    return filterStatus === "all" || st === filterStatus;
  });

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#101B33] flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-[#4169E1]" />
              Advertisement Scheduling Calendar (Asia/Kolkata IST)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Default start time is 12:00 AM midnight IST. Track Monthly, Fortnightly,
              Quarterly, Half-Yearly, and Yearly schedules.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["monthly", "weekly", "queue"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize border cursor-pointer ${
                  viewMode === m
                    ? "bg-[#4169E1] text-white border-[#4169E1]"
                    : "bg-slate-50 text-slate-700 border-slate-200"
                }`}
              >
                {m === "queue" ? "Lifecycle Queue" : `${m} View`}
              </button>
            ))}
          </div>
        </div>

        {/* Status Legend / Filter Bar */}
        <div className="flex flex-wrap gap-2 text-xs">
          {[
            { id: "all", label: "All Campaigns" },
            { id: "live", label: "Live" },
            { id: "scheduled", label: "Upcoming / Scheduled" },
            { id: "pending", label: "Pending Approval" },
            { id: "held", label: "Held" },
            { id: "rejected", label: "Rejected" },
            { id: "expired", label: "Expired" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterStatus(f.id)}
              className={`px-3 py-1 rounded-full font-semibold border cursor-pointer ${
                filterStatus === f.id
                  ? "bg-[#101B33] text-white border-[#101B33]"
                  : f.id === "all"
                  ? "bg-white text-slate-700 border-slate-200"
                  : COLOR_MAP[f.id]
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {viewMode === "monthly" && (
          <div className="space-y-3">
            <div className="text-sm font-bold text-[#101B33]">{monthLabel}</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((dayNum) => {
                const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
                const dayAds = filtered.filter(
                  (a) =>
                    dateStr >= (a.startDate || "2020-01-01") &&
                    dateStr <= (a.endDate || "2099-12-31")
                );
                return (
                  <div
                    key={dayNum}
                    className={`min-h-[86px] rounded-xl border p-2 space-y-1 ${
                      dayNum === today.getUTCDate()
                        ? "border-[#4169E1] bg-blue-50/40"
                        : "border-slate-200 bg-slate-50/40"
                    }`}
                  >
                    <div className="text-[11px] font-bold text-[#101B33]">
                      {dayNum}
                    </div>
                    <div className="space-y-1">
                      {dayAds.slice(0, 2).map((a) => {
                        const st = computeAdLifecycleStatus(a);
                        return (
                          <div
                            key={a.id}
                            title={`${a.title} (${st})`}
                            className={`text-[9px] font-semibold px-1.5 py-0.5 rounded border truncate ${
                              COLOR_MAP[st] || COLOR_MAP.approved
                            }`}
                          >
                            {a.campaignCode}: {a.title}
                          </div>
                        );
                      })}
                      {dayAds.length > 2 && (
                        <div className="text-[9px] font-bold text-[#4169E1]">
                          +{dayAds.length - 2} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {(viewMode === "weekly" || viewMode === "queue") && (
          <div className="space-y-2.5">
            {filtered.map((a) => {
              const st = computeAdLifecycleStatus(a);
              return (
                <div
                  key={a.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          COLOR_MAP[st] || COLOR_MAP.approved
                        }`}
                      >
                        {st}
                      </span>
                      <span className="font-mono font-bold text-[#4169E1]">
                        {a.campaignCode}
                      </span>
                      <span className="font-bold text-[#101B33]">{a.title}</span>
                    </div>
                    <div className="text-slate-500 flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {a.startDate} ({a.startTime || "00:00"} IST) → {a.endDate} (
                        {a.endTime || "23:59"} IST)
                      </span>
                      <span>Recurrence: {a.recurrenceType}</span>
                      <span>Regions: {a.regionSlugs.join(", ")}</span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-[#101B33]">
                    {a.impressions} views · {a.clicks} clicks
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
