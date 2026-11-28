"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";

export function PropertyGallery({
  images,
  title,
  propertyCode,
}: {
  images: string[];
  title: string;
  propertyCode: string;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeSrc = images[selectedIdx] || images[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-100 border border-[#E6ECF5]">
        <img
          src={activeSrc}
          alt={`${title} — view ${selectedIdx + 1}`}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-4 left-4 flex items-center gap-2">
          <span className="px-3 py-1 rounded-lg bg-[#10243E]/85 text-white text-xs font-mono font-semibold">
            {propertyCode}
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white/95 text-[#10243E] text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-[#16A36A]" />
            Verified Listing (Demo)
          </span>
        </div>
        <span className="pointer-events-none select-none absolute bottom-4 right-4 text-xs font-semibold uppercase tracking-wider text-white/85 bg-[#10243E]/60 backdrop-blur-sm px-3 py-1 rounded-lg">
          Flat on Rent · Watermarked Preview
        </span>
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {images.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`relative aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                idx === selectedIdx
                  ? "border-[#2563EB] ring-2 ring-blue-200"
                  : "border-transparent opacity-75 hover:opacity-100"
              }`}
            >
              <img
                src={src}
                alt={`${title} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
