"use client";

import { useState } from "react";
import {
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  PauseCircle,
  PlayCircle,
  Plus,
  Trash2,
} from "lucide-react";
import { BuilderLogoItem } from "@/lib/data/builder-logos";

export function SuperAdminBuilderLogosPanel({
  initialLogos,
  onNotice,
}: {
  initialLogos: BuilderLogoItem[];
  onNotice: (n: { type: "ok" | "err"; text: string }) => void;
}) {
  const [logos, setLogos] = useState<BuilderLogoItem[]>(initialLogos);
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [region, setRegion] = useState("Palghar & Boisar");
  const [imageUrl, setImageUrl] = useState("/images/builders/tata-housing.png");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleUploadLogoFile(file: File | undefined) {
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
        onNotice({ type: "err", text: json.error || "Logo upload failed." });
        return;
      }
      setImageUrl(json.url);
      onNotice({ type: "ok", text: "Builder brand logo uploaded cleanly." });
    } finally {
      setUploading(false);
    }
  }

  async function handleAddLogo(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/super-admin/builder-logos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, tagline, region, imageUrl }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotice({ type: "err", text: json.error || "Failed to add logo." });
        return;
      }
      setLogos(json.logos || []);
      setName("");
      setTagline("");
      onNotice({
        type: "ok",
        text: `Added builder logo "${name}" to live homepage scrolling strip.`,
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function runAction(
    logo: BuilderLogoItem,
    action: "enable" | "disable" | "hold" | "resume"
  ) {
    const res = await fetch("/api/super-admin/builder-logos", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, id: logo.id }),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotice({ type: "err", text: json.error || "Failed to update logo." });
      return;
    }
    setLogos(json.logos || []);
    onNotice({
      type: "ok",
      text: `${logo.name} marked ${action.toUpperCase()}.`,
    });
  }

  async function handleRemove(logo: BuilderLogoItem) {
    if (!window.confirm(`Remove builder logo "${logo.name}" permanently?`)) return;
    const res = await fetch(
      `/api/super-admin/builder-logos?id=${encodeURIComponent(logo.id)}`,
      { method: "DELETE" }
    );
    const json = await res.json();
    if (!res.ok) {
      onNotice({ type: "err", text: json.error || "Failed to remove logo." });
      return;
    }
    setLogos(json.logos || []);
    onNotice({ type: "ok", text: `Removed builder logo "${logo.name}".` });
  }

  const activeCount = logos.filter((l) => l.isEnabled && !l.isHeld).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <div className="text-[11px] font-semibold uppercase text-slate-500">
            Total Brand Builder Logos
          </div>
          <div className="text-2xl font-extrabold text-[#101B33] mt-1">
            {logos.length}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-emerald-200 p-4 shadow-sm">
          <div className="text-[11px] font-semibold uppercase text-[#10B981]">
            Live on Homepage Scrolling Strip
          </div>
          <div className="text-2xl font-extrabold text-[#101B33] mt-1">
            {activeCount}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-amber-200 p-4 shadow-sm">
          <div className="text-[11px] font-semibold uppercase text-[#F59E0B]">
            On Hold / Disabled
          </div>
          <div className="text-2xl font-extrabold text-[#101B33] mt-1">
            {logos.length - activeCount}
          </div>
        </div>
      </div>

      {/* Add Brand Builder Logo Form */}
      <form
        onSubmit={handleAddLogo}
        className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm"
      >
        <h2 className="text-base font-bold text-[#101B33] flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#4169E1]" />
          Add New Builder Brand Logo (Homepage Scrolling Strip Below Hero)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Builder / Developer Name *"
            className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-[#4169E1]"
          />
          <input
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            placeholder="Corridor / Region (e.g., Boisar & Palghar)"
            className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-[#4169E1]"
          />
          <input
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Tagline (e.g., Verified Township Developer)"
            className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-[#4169E1]"
          />
          <div className="flex flex-wrap gap-2 items-center">
            <input
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="/images/builders/..."
              className="flex-1 min-w-[160px] h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 font-mono text-[11px] outline-none"
            />
            <label className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-[#4169E1] font-semibold cursor-pointer">
              <ImagePlus className="w-4 h-4 text-[#4169E1]" />
              <span>{uploading ? "Uploading..." : "Upload Logo"}</span>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.gif,image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(e) => handleUploadLogoFile(e.target.files?.[0])}
              />
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4169E1] hover:bg-[#3155C9] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
        >
          <Plus className="w-4 h-4" />
          <span>{submitting ? "Adding..." : "Add Builder Logo"}</span>
        </button>
      </form>

      {/* Builder Logos Inventory with Hold / Enable / Disable / Remove */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
        <h3 className="text-base font-bold text-[#101B33]">
          Managed Builder Partner Logos ({logos.length})
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {logos.map((logo) => {
            const visible = logo.isEnabled && !logo.isHeld;
            return (
              <div
                key={logo.id}
                className={`rounded-2xl border p-4 space-y-3 ${
                  visible
                    ? "border-slate-200 bg-slate-50/40"
                    : "border-amber-200 bg-amber-50/30 opacity-85"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-20 h-14 rounded-xl bg-white border border-slate-200 flex items-center justify-center p-1.5 overflow-hidden shrink-0">
                    <img
                      src={logo.imageUrl}
                      alt={logo.name}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-[#101B33] truncate">
                      {logo.name}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {logo.region || logo.tagline}
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          visible
                            ? "bg-emerald-100 text-[#10B981]"
                            : logo.isHeld
                            ? "bg-amber-100 text-[#F59E0B]"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {visible ? "Live" : logo.isHeld ? "On Hold" : "Disabled"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-200 text-[11px]">
                  {logo.isEnabled ? (
                    <button
                      type="button"
                      onClick={() => runAction(logo, "disable")}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700 cursor-pointer"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      Disable
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => runAction(logo, "enable")}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 font-semibold text-[#10B981] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Enable
                    </button>
                  )}

                  {logo.isHeld ? (
                    <button
                      type="button"
                      onClick={() => runAction(logo, "resume")}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 font-semibold text-[#4169E1] cursor-pointer"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      Resume
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => runAction(logo, "hold")}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 font-semibold text-amber-800 cursor-pointer"
                    >
                      <PauseCircle className="w-3.5 h-3.5" />
                      Hold
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleRemove(logo)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 border border-red-200 font-semibold text-[#EF4444] cursor-pointer ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-[11px] text-slate-500 flex items-center gap-1.5 pt-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
          Only Enabled and un-held logos appear on the scrolling strip directly below
          the homepage Hero section.
        </div>
      </div>
    </div>
  );
}
