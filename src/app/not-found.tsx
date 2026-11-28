import Link from "next/link";
import { Building2 } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center bg-[#F7F9FC] px-4 py-12">
      <div className="max-w-md w-full card-surface p-8 text-center space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-[#10243E] text-[#D6A84F] flex items-center justify-center mx-auto">
          <Building2 className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-[#10243E]">Page Not Found</h1>
        <p className="text-sm text-[#5B6B82]">
          The requested listing or page could not be found. It may be pending review,
          archived, or moved.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/properties"
            className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold"
          >
            Browse Properties
          </Link>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl border border-[#DCE5F2] text-sm font-semibold text-[#10243E]"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
