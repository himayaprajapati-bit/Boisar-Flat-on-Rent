"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center bg-[#F7F9FC] px-4 py-12">
      <div className="max-w-md w-full card-surface p-8 text-center space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-[#10243E]">Something Went Wrong</h1>
        <p className="text-sm text-[#5B6B82]">
          {error.message || "An unexpected error occurred while loading this page."}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="px-4 py-2.5 rounded-xl border border-[#DCE5F2] text-sm font-semibold text-[#10243E]"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
