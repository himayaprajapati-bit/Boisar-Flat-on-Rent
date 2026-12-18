"use client";

import {
  BadgeCheck,
  Building2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

export interface ProfileDetailItem {
  label: string;
  value: string;
}

export interface ProfileStatItem {
  label: string;
  value: string | number;
  highlight?: boolean;
}

export function DashboardProfileShowcase({
  roleLabel,
  fullName,
  email,
  mobile,
  avatarUrl,
  fallbackAvatar,
  badgeText,
  badgeTone = "emerald",
  themeAccent = "blue",
  details,
  stats,
  onEditProfile,
}: {
  roleLabel: string;
  fullName: string;
  email: string;
  mobile?: string | null;
  avatarUrl?: string | null;
  fallbackAvatar: string;
  badgeText: string;
  badgeTone?: "emerald" | "blue" | "amber";
  themeAccent?: "blue" | "emerald" | "purple" | "teal";
  details: ProfileDetailItem[];
  stats: ProfileStatItem[];
  onEditProfile?: () => void;
}) {
  const toneClass =
    badgeTone === "emerald"
      ? "bg-emerald-50 text-[#16A36A] border-emerald-200"
      : badgeTone === "blue"
      ? "bg-blue-50 text-[#2563EB] border-blue-200"
      : "bg-amber-50 text-amber-800 border-amber-200";

  const coverGradient =
    themeAccent === "emerald"
      ? "from-[#064E3B] via-[#047857] to-[#10B981]"
      : themeAccent === "purple"
      ? "from-[#3B0764] via-[#5B21B6] to-[#7C3AED]"
      : themeAccent === "teal"
      ? "from-[#134E4A] via-[#0F766E] to-[#14B8A6]"
      : "from-[#10243E] via-[#1D4ED8] to-[#0EA5E9]";

  return (
    <section className="card-surface overflow-hidden">
      {/* Role-Themed Accent Cover Strip */}
      <div className={`h-20 bg-gradient-to-r ${coverGradient} relative`}>
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="relative h-full px-6 flex items-center justify-between text-white">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Personal Profile · {roleLabel}
          </span>
          {onEditProfile && (
            <button
              type="button"
              onClick={onEditProfile}
              className="px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-semibold text-white cursor-pointer transition-colors"
            >
              Update Photo &amp; Details
            </button>
          )}
        </div>
      </div>

      <div className="p-6 -mt-10 relative space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          {/* Avatar + Identity */}
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="w-24 h-24 rounded-2xl overflow-hidden bg-white p-1 shadow-md border border-[#DCE5F2] shrink-0">
              <img
                src={avatarUrl || fallbackAvatar}
                alt={fullName}
                className="w-full h-full object-cover rounded-xl bg-slate-100"
              />
            </div>

            <div className="space-y-1.5 pb-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-[#10243E]">
                  {fullName}
                </h2>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${toneClass}`}
                >
                  <BadgeCheck className="w-3.5 h-3.5" />
                  {badgeText}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5B6B82]">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#2563EB]" />
                  {email}
                </span>
                {mobile && (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#16A36A]" />
                    {mobile}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Personal History / Quick KPI Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {stats.map((st) => (
              <div
                key={st.label}
                className="px-3.5 py-2.5 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] min-w-[100px]"
              >
                <div className="text-[11px] font-medium text-[#5B6B82]">
                  {st.label}
                </div>
                <div
                  className={`text-base sm:text-lg font-extrabold mt-0.5 ${
                    st.highlight ? "text-[#16A36A]" : "text-[#10243E]"
                  }`}
                >
                  {st.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Structured Personal Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-[#EDF2F7]">
          {details.map((item, idx) => {
            const Icon =
              idx === 0
                ? UserCheck
                : idx === 1
                ? Phone
                : idx === 2
                ? Building2
                : MapPin;
            return (
              <div
                key={item.label}
                className="p-3 rounded-xl bg-[#F7F9FC] border border-[#E6ECF5] flex items-start gap-2.5"
              >
                <Icon className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#5B6B82]">
                    {item.label}
                  </div>
                  <div className="text-xs font-bold text-[#10243E] truncate mt-0.5">
                    {item.value || "Not provided yet"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
